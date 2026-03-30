const { connectDB } = require("./config/db");

const {
  findCredentialsByPerson,
  findQualificationsByPerson,
  findCredentialsByOrganisation
} = require("./repositories/credentialRepository");

const {
  findLearningOpportunitiesOfQualification
} = require("./repositories/qualificationRepository");

const {
  findAccreditationsOfQualification
} = require("./repositories/accreditationRepository");

async function run() {
  try {
    await connectDB();

    // ✅ REAL IDs from your seed output
    const personId = "69b90fcc3524960d842e6dd5";
    const orgId = "69b90fcc3524960d842e6dd1";
    const qualificationId = "69b90fcc3524960d842e6dd3";

    console.log("\n1. Credentials of person");
    const credentials = await findCredentialsByPerson(personId);
    console.log(credentials);

    console.log("\n2. Qualifications of person");
    const qualifications = await findQualificationsByPerson(personId);
    console.log(qualifications);

    console.log("\n3. Learning opportunities of qualification");
    const opportunities = await findLearningOpportunitiesOfQualification(qualificationId);
    console.log(opportunities);

    console.log("\n4. Credentials issued by organisation");
    const orgCredentials = await findCredentialsByOrganisation(orgId);
    console.log(orgCredentials);

    console.log("\n5. Accreditations of qualification");
    const accreditations = await findAccreditationsOfQualification(qualificationId);
    console.log(accreditations);

  } catch (error) {
    console.error("Error running app:", error);
  }
}

run();