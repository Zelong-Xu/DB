const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

/**
 * Find accreditations of a qualification
 */
async function findAccreditationsOfQualification(qualificationId) {
  const db = getDB();

  return db.collection("accreditations").aggregate([
    {
      $match: {
        qualificationId: new ObjectId(qualificationId)
      }
    },
    {
      $lookup: {
        from: "organisations",
        localField: "accreditingAgentId",
        foreignField: "_id",
        as: "accreditor"
      }
    },
    {
      $unwind: "$accreditor"
    },
    {
      $project: {
        _id: 0,
        decision: 1,
        reviewDate: 1,
        accreditorName: "$accreditor.legalName",
        accreditorCountry: "$accreditor.countryCode"
      }
    }
  ]).toArray();
}

module.exports = {
  findAccreditationsOfQualification
};