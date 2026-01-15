
const {selectors} = require("./selectors")
const {credentials} = require("./credentials")
const {data} = require("./data")

const {faker} = require("faker")



const uuid = () => Cypress._.random(0, 1e4)
const id = uuid()
const testId = `Test${id}` 


let user;

  before(function () {
      cy.task("freshUser").then((object) => {
          user = object;
      });
  });



const commons = {

   homepage_title() {
        cy.title().should('include', data.title)
    }





}
module.exports = {commons}





