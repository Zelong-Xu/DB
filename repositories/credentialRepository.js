const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

async function findCredentialsByPerson(personId) {
  const db = getDB();

  return db.collection("credentials").find({
    subjectPersonId: new ObjectId(personId)
  }).toArray();
}

async function findQualificationsByPerson(personId) {
  const db = getDB();

  return db.collection("credentials").aggregate([
    {
      $match: { subjectPersonId: new ObjectId(personId) }
    },
    {
      $unwind: "$claims"
    },
    {
      $match: { "claims.claimType": "LearningAchievement" }
    },
    {
      $lookup: {
        from: "qualifications",
        localField: "claims.specificationId",
        foreignField: "_id",
        as: "qualification"
      }
    },
    {
      $unwind: "$qualification"
    },
    {
      $project: {
        _id: 0,
        credentialId: 1,
        qualificationTitle: "$qualification.title",
        EQFLevel: "$qualification.EQFLevel"
      }
    }
  ]).toArray();
}

async function findCredentialsByOrganisation(orgId) {
  const db = getDB();

  return db.collection("credentials").find({
    issuerOrganisationId: new ObjectId(orgId)
  }).toArray();
}

module.exports = {
  findCredentialsByPerson,
  findQualificationsByPerson,
  findCredentialsByOrganisation
};