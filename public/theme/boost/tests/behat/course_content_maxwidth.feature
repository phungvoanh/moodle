@theme @theme_boost
Feature: Course drawers follow a custom course content width
  In order to use the width that suits my site
  As an administrator
  I need the drawers to stay beside the content when I override the course content maximum width

  Background:
    Given the following "course" exists:
      | fullname     | Course 1 |
      | shortname    | C1       |
      | numsections  | 3        |
      | initsections | 1        |
    And the following "blocks" exist:
      | blockname    | contextlevel | reference | pagetypepattern | defaultregion |
      | online_users | Course       | C1        | course-view-*   | side-pre      |
    And I change window size to "large"

  @javascript
  Scenario Outline: Both open drawers stay beside the content
    Given the course content maximum width is set to "<width>"
    When I am on the "C1" "Course" page logged in as "admin"
    Then the course drawers should be beside the content column
    And widening the course index should only take space from the content column

    # A keyword, a percentage and a CSS function are each handled differently in the drawer position calculations.
    Examples:
      | width            |
      | none             |
      | unset            |
      | 100%             |
      | min(600px, 90vw) |

  @javascript
  Scenario: The toggle button of a closed drawer stays beside the content when it has no maximum width
    Given the course content maximum width is set to "none"
    And I am on the "C1" "Course" page logged in as "admin"
    When I click on "Close block drawer" "button"
    Then the course drawers should be beside the content column
