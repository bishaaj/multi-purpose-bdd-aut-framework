const { defineConfig } = require("cypress");


const createBundler = require("@bahmutov/cypress-esbuild-preprocessor");
const addCucumberPreprocessorPlugin =
  require("@badeball/cypress-cucumber-preprocessor").addCucumberPreprocessorPlugin;
const createEsbuildPlugin =
  require("@badeball/cypress-cucumber-preprocessor/esbuild").createEsbuildPlugin;

// File download
const {downloadFile} = require('cypress-downloadfile/lib/addPlugin')

// Reporter
const { allureCypress } = require ("allure-cypress/reporter");

// Dummy data
const faker = require("faker");





module.exports = defineConfig({
  reporter: 'cypress-mochawesome-reporter',
  // reporterOptions: {
  //   charts: true,
  //   reportPageTitle: 'custom-title',
  //   embeddedScreenshots: true,
  //   inlineAssets: true,
  //   saveAllAttempts: false,
  // },

  e2e: {
    async setupNodeEvents(on, config) {
      // implement node event listeners here
      const bundler = createBundler({
        plugins: [createEsbuildPlugin(config)],
      });

     allureCypress(on, config, {
        resultsDir: "allure-results",
      });

       on('task', {
        log(message) {
          console.log(message)

          return null
        },

        table(message) {
          console.table(message)
     
          return null
        }
      });
 
      on('task', {downloadFile})

      on("file:preprocessor", bundler);
      await addCucumberPreprocessorPlugin(on, config);

      on("task", {
        freshUser() {
            user = {
                firstname: faker.name.firstName(),
                lastname: faker.name.lastName(),
                email: faker.internet.email(),
                password: "SuperSecret",
            };
            return user;
        },
    });

     
      return config;      
    },
    env: {
      
  },


    specPattern: ["**/*.feature", "cypress/e2e/**/*.js.{js,jsx,ts,tsx}"],
    baseUrl: "https://automationteststore.com/",
    chromeWebSecurity: false,
    failOnStatusCode: false,
    experimentalStudio: true,    
    numTestsKeptInMemory: 10,
    defaultCommandTimeout: 30000,
    pageLoadTimeout: 80000,
    viewportHeight: 1080,
    viewportWidth: 1920,
    requestTimeout: 60000,
    responseTimeout: 15000,
    video: false,
    retries: {
      runMode: 0,
      openMode: 0
    },
  },
});

