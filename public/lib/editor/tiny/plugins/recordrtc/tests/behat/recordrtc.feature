@editor @editor_tiny @tiny_recordrtc @javascript
Feature: Record media in the TinyMCE editor
  In order to share a recording which others can play
  As a user
  I need the recording to have all the metadata that players use

  Background:
    Given I log in as "admin"
    And I open my profile in edit mode
    And the browser records the content of "lib/editor/tiny/plugins/recordrtc/tests/fixtures/firefox_recording.webm" in TinyMCE
    And I click on the "Record video" button for the "Description" TinyMCE editor
    And I click on "Start recording" "button" in the "Record video" "dialogue"

  Scenario: The duration and seek index are added to a video which the browser recorded without them
    Given I click on "[data-action='startstop']" "css_element" in the "Record video" "dialogue"
    And I click on "Attach recording" "button" in the "Record video" "dialogue"
    And I wait until "[data-region='modal-container'].show" "css_element" does not exist
    And I press "Update profile"
    When I follow "Profile" in the user menu
    Then the TinyMCE recording should be 5 seconds long
    And the TinyMCE recording should have a seek index

  Scenario: The keyboard focus stays on the record button when the recording stops
    When I click on "[data-action='startstop']" "css_element" in the "Record video" "dialogue"
    Then the focused element is "Record again" "button" in the "Record video" "dialogue"
