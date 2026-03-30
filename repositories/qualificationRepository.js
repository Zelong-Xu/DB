const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

async function findLearningOpportunitiesOfQualification(qualificationId) {
  const db = getDB();

  return db.collection("qualifications").aggregate([
    {
      $match: { _id: new ObjectId(qualificationId) }
    },
    {
      $lookup: {
        from: "learningOpportunities",
        localField: "learningOpportunityIds",
        foreignField: "_id",
        as: "opportunities"
      }
    },
    {
      $project: {
        _id: 0,
        qualificationCode: 1,
        title: 1,
        opportunities: 1
      }
    }
  ]).toArray();
}

module.exports = {
  findLearningOpportunitiesOfQualification
};