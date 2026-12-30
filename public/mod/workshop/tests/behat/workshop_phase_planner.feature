@mod @mod_workshop
Feature: Workshop phase planner
  In order to know which tasks I can act on
  As a teacher
  I need to tell the task links in the phase planner apart from the text around them

  @javascript
  Scenario: Only the tasks which have a link are underlined in the phase planner
    Given the following "users" exist:
      | username | firstname | lastname | email                |
      | teacher1 | Teacher   | 1        | teacher1@example.com |
    And the following "courses" exist:
      | fullname | shortname |
      | Course 1 | C1        |
    And the following "course enrolments" exist:
      | user     | course | role           |
      | teacher1 | C1     | editingteacher |
    And the following "activities" exist:
      | activity | name       | course |
      | workshop | Workshop 1 | C1     |
    When I am on the "Workshop 1" "workshop activity" page logged in as teacher1
    # The setup phase is the active one, and the other phases are painted in a different colour.
    Then the "Edit assessment form" task in the workshop phase planner should be underlined
    And the "Allocate submissions" task in the workshop phase planner should be underlined
    And the "Calculate submission grades" task in the workshop phase planner should not be underlined
