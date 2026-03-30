const { MongoClient, ObjectId } = require("mongodb");
require("dotenv").config();

async function seed() {
  const client = new MongoClient(process.env.MONGO_URI);

  try {
    await client.connect();
    const db = client.db("elmoDB");

    // Optional: clean old collections first
    const collections = [
      "persons",
      "organisations",
      "qualifications",
      "learningOpportunities",
      "credentials",
      "accreditations"
    ];

    for (const name of collections) {
      const exists = await db.listCollections({ name }).hasNext();
      if (exists) {
        await db.collection(name).drop();
      }
    }

    // Create ids
    const orgId = new ObjectId();
    const accreditorId = new ObjectId();
    const qualificationId = new ObjectId();
    const learningOpportunityId = new ObjectId();
    const personId = new ObjectId();
    const credentialId = new ObjectId();
    const accreditationId = new ObjectId();

    // Create collections
    await db.createCollection("persons");
    await db.createCollection("organisations");
    await db.createCollection("qualifications");
    await db.createCollection("learningOpportunities");
    await db.createCollection("credentials");
    await db.createCollection("accreditations");

    // Create indexes
    await db.collection("persons").createIndex({ personId: 1 }, { unique: true });
    await db.collection("organisations").createIndex({ organisationId: 1 }, { unique: true });
    await db.collection("qualifications").createIndex({ qualificationCode: 1 }, { unique: true });
    await db.collection("credentials").createIndex({ credentialId: 1 }, { unique: true });

    await db.collection("credentials").createIndex({ subjectPersonId: 1 });
    await db.collection("credentials").createIndex({ issuerOrganisationId: 1 });
    await db.collection("learningOpportunities").createIndex({ organisationId: 1 });
    await db.collection("accreditations").createIndex({ qualificationId: 1 });

    // Insert organisations
    await db.collection("organisations").insertMany([
      {
        _id: orgId,
        organisationId: "ORG001",
        legalName: "Berlin Institute of Technology",
        countryCode: "DE",
        contactPoint: {
          email: "info@bit.example",
          phone: "+49-30-555000"
        }
      },
      {
        _id: accreditorId,
        organisationId: "ORG999",
        legalName: "German Accreditation Council",
        countryCode: "DE"
      }
    ]);

    // Insert qualification
    await db.collection("qualifications").insertOne({
      _id: qualificationId,
      qualificationCode: "CS-BSC-001",
      title: "Bachelor of Science in Computer Science",
      EQFLevel: 6,
      learningOpportunityIds: [learningOpportunityId]
    });

    // Insert learning opportunity
    await db.collection("learningOpportunities").insertOne({
      _id: learningOpportunityId,
      title: "BSc Computer Science 2025 Intake",
      organisationId: orgId,
      admissionProcedure: {
        description: "Submit transcripts and language certificate"
      },
      schedule: {
        startDate: new Date("2025-10-01"),
        durationMonths: 36
      },
      priceDetails: [
        {
          category: "tuition",
          amount: 1500,
          currency: "EUR"
        }
      ]
    });

    // Insert accreditation
    await db.collection("accreditations").insertOne({
      _id: accreditationId,
      organisationId: orgId,
      qualificationId: qualificationId,
      accreditingAgentId: accreditorId,
      decision: "approved",
      reviewDate: new Date("2024-05-01")
    });

    // Insert person
    await db.collection("persons").insertOne({
      _id: personId,
      personId: "P001",
      givenName: "Anna",
      familyName: "Schmidt",
      citizenshipCountry: "DE",
      contactPoint: {
        email: "anna@example.com"
      },
      credentialIds: [credentialId]
    });

    // Insert credential
    await db.collection("credentials").insertOne({
      _id: credentialId,
      credentialId: "CRED001",
      subjectPersonId: personId,
      issuerOrganisationId: orgId,
      issuedAt: new Date("2025-09-30"),
      claims: [
        {
          claimType: "LearningAchievement",
          title: "Bachelor Degree Awarded",
          specificationId: qualificationId,
          awardedBy: {
            organisationId: orgId,
            awardingDate: new Date("2025-09-30"),
            location: "Berlin"
          }
        },
        {
          claimType: "LearningAssessment",
          title: "Final Thesis",
          grade: 1.7,
          assessmentStatus: "passed"
        }
      ]
    });

    console.log("Database seeded successfully");
    console.log("personId:", personId.toString());
    console.log("orgId:", orgId.toString());
    console.log("qualificationId:", qualificationId.toString());
  } catch (error) {
    console.error("Seed failed:", error);
  } finally {
    await client.close();
  }
}

seed();