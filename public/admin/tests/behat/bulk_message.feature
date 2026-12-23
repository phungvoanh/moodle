@core @core_admin @core_message
Feature: Send a message to users from the bulk user actions
  In order to contact many users without waiting for every message to be sent
  As an administrator
  I need bulk messages to be sent in the background

  Background:
    Given the following "users" exist:
      | username | firstname | lastname | email             |
      | user1    | User      | One      | one@example.com   |
      | user2    | User      | Two      | two@example.com   |
      | user3    | User      | Three    | three@example.com |

  Scenario: Messages to the selected users are queued and then sent by an ad hoc task
    Given I log in as "admin"
    And I navigate to "Users > Accounts > Bulk user actions" in site administration
    And I set the field "Available" to "User One"
    And I press "Add to selection"
    And I set the field "Available" to "User Two"
    And I press "Add to selection"
    And I set the field "id_action" to "Send a message"
    And I press "Go"
    And I set the field "Message body" to "Hello everyone"
    And I press "Save changes"
    And I should see "User One, User Two"
    When I press "Yes"
    Then I should see "The message has been queued and will be sent in the background. Number of recipients: 2"
    # The selection is kept, so that other bulk actions can follow.
    And the "Selected" select box should contain "User One"
    And the "Selected" select box should contain "User Two"
    And I log out
    And I log in as "user1"
    And I should not see "1" in the "Toggle messaging drawer" "button"
    And I run all adhoc tasks
    And I reload the page
    And I should see "1" in the "Toggle messaging drawer" "button"
    And I log out
    And I log in as "user3"
    And I should not see "1" in the "Toggle messaging drawer" "button"
