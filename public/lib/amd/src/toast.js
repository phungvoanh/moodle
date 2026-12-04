// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * A system for displaying small snackbar notifications to users which disappear shortly after they are shown.
 *
 * @module     core/toast
 * @copyright  2019 Andrew Nicols <andrew@nicols.co.uk>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import Templates from 'core/templates';
import Notification from 'core/notification';
import Pending from 'core/pending';

const regionSelector = '.toast-wrapper';
// Match the layered element selectors used by core/modal and YUI dialogues.
const zIndexSelectors = '[role="dialog"], [role="menubar"], .moodle-has-zindex, .modal.show';
let modalListenerRegistered = false;

/**
 * Add a new region to place toasts in, taking in a parent element.
 *
 * @method
 * @param {HTMLElement} parent
 */
export const addToastRegion = async(parent) => {
    const pendingPromise = new Pending('addToastRegion');

    try {
        const {html, js} = await Templates.renderForPromise('core/local/toast/wrapper', {});
        Templates.prependNodeContents(parent, html, js);
    } catch (e) {
        Notification.exception(e);
    }

    pendingPromise.resolve();
};

/**
 * Add a new toast or snackbar notification to the page.
 *
 * @method
 * @param {String|Promise<string>} message
 * @param {Object} configuration
 * @param {String} [configuration.title]
 * @param {String} [configuration.subtitle]
 * @param {String} [configuration.type=info] Optional type of the toast notification ('success', 'info', 'warning' or 'danger')
 * @param {Boolean} [configuration.autohide=true]
 * @param {Boolean} [configuration.closeButton=false]
 * @param {Number} [configuration.delay=4000]
 * @param {Boolean} [configuration.visuallyHidden=false] Whether the toast should be visually hidden. This is intended for cases
 *                                                       where we want to announce ARIA live updates for screen reader users only.
 *
 * @example
 * import {add as addToast} from 'core/toast';
 * import {getString} from 'core/str';
 *
 * addToast('Example string', {
 *     type: 'warning',
 *     autohide: false,
 *     closeButton: true,
 * });
 *
 * addToast(getString('example', 'mod_myexample'), {
 *     type: 'warning',
 *     autohide: false,
 *     closeButton: true,
 * });
 *
 * addToast('A string to be rendered visually hidden', {
 *     visuallyHidden: true,
 * });
 */
export const add = async(message, configuration) => {
    const pendingPromise = new Pending('addToastRegion');
    configuration = {
        type: 'info',
        closeButton: false,
        autohide: true,
        delay: 4000,
        visuallyHidden: false,
        ...configuration,
    };

    // Ensure that visually hidden toasts are always autohidden and do not have a close button that can receive keyboard focus.
    if (configuration.visuallyHidden) {
        configuration.autohide = true;
        configuration.closeButton = false;
    }

    const templateName = `core/local/toast/message`;
    try {
        const {html, js} = await Templates.renderForPromise(templateName, {
            message: await message,
            ...configuration
        });

        const targetNode = await getTargetNode();
        registerModalEventListener();
        updateToastRegionZIndex(targetNode);
        Templates.prependNodeContents(targetNode, html, js);
    } catch (e) {
        Notification.exception(e);
    }

    pendingPromise.resolve();
};

const getTargetNode = async() => {
    const regions = document.querySelectorAll(regionSelector);

    if (regions.length) {
        return regions[regions.length - 1];
    }

    await addToastRegion(document.body, 'fixed-bottom');
    return getTargetNode();
};

/**
 * Remove a parent region.
 *
 * This is useful in cases such as where a dialog is to be removed and the toast region should be moved back to the body.
 *
 * @param {HTMLElement} parent The region that the toast region is currently a child of.
 * @param {HTMLElement} newParent The parent element to move the toast region content to.
 */
export const removeToastRegion = async(parent, newParent = document) => {
    const pendingPromise = new Pending('core/toast:removeToastRegion');
    const getRegionFromParent = (thisParent) => thisParent.querySelector(regionSelector);

    const regionToRemove = getRegionFromParent(parent);
    if (regionToRemove) {
        const targetRegion = getRegionFromParent(newParent);
        const movedNodes = [...regionToRemove.children];

        if (targetRegion) {
            movedNodes.forEach((node) => {
                targetRegion.insertBefore(node, targetRegion.firstChild);
            });
        }

        regionToRemove.remove();

        if (targetRegion && movedNodes.length > 0) {
            registerModalEventListener();
            updateToastRegionZIndex(targetRegion);
        }
    }
    pendingPromise.resolve();
};

/**
 * Determine the highest z-index value among visible layered elements on the page.
 *
 * @param {HTMLElement} targetNode The toast wrapper element to exclude from comparison.
 * @returns {number} The highest visible z-index value found, or 0 if none.
 * @private
 */
const getHighestZIndex = (targetNode) => {
    let highestZIndex = 0;

    document.querySelectorAll(zIndexSelectors).forEach((item) => {
        if (item === targetNode || targetNode.contains(item)) {
            return;
        }

        const style = window.getComputedStyle(item);
        // Skip hidden elements so closed or detached modals do not inflate the z-index.
        if (style.display === 'none' || style.visibility === 'hidden' || item.getClientRects().length === 0) {
            return;
        }

        const parsedZIndex = parseInt(style.zIndex, 10);
        if (!Number.isNaN(parsedZIndex) && parsedZIndex > highestZIndex) {
            highestZIndex = parsedZIndex;
        }
    });

    return highestZIndex;
};

/**
 * Update the z-index of a toast region so it overlays active modals and other layered elements.
 *
 * @param {HTMLElement} targetNode The toast wrapper element to update.
 * @private
 */
const updateToastRegionZIndex = (targetNode) => {
    // Reset any previous inline z-index so we compare against the stylesheet baseline.
    targetNode.style.zIndex = '';

    const parsedBaseZIndex = parseInt(window.getComputedStyle(targetNode).zIndex, 10);
    const baseZIndex = Number.isNaN(parsedBaseZIndex) ? 0 : parsedBaseZIndex;
    const highestZIndex = getHighestZIndex(targetNode);

    if (highestZIndex > 0 && highestZIndex >= baseZIndex) {
        targetNode.style.zIndex = `${highestZIndex + 1}`;
    }
};

/**
 * Register a document-level listener to keep active toast regions above newly shown modals.
 *
 * @private
 */
const registerModalEventListener = () => {
    if (modalListenerRegistered) {
        return;
    }

    modalListenerRegistered = true;
    document.addEventListener('core/modal:shown', () => {
        document.querySelectorAll(regionSelector).forEach((region) => {
            if (region.children.length > 0) {
                updateToastRegionZIndex(region);
            }
        });
    });
};
