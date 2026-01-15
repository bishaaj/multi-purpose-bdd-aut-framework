import {When, Then} from "@badeball/cypress-cucumber-preprocessor"
import {AutoTestStoreHomepage} from "../../../pages/auto_test_store_homepage"



const auto_test_store_homepage = new AutoTestStoreHomepage()

Then('I should be able to confirm the Automation Test Store homepage is displayed', () =>{
    auto_test_store_homepage.verify_homepage_title()
    // cy.checkAccessibility();
})