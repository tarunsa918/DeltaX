import Activity from "../models/Activity.js";

export const getProjectActivities = async (req, res) => {
  try {
    const activities = await Activity.find({
      project: req.params.projectId,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
//adding a new comment so i can commti
 export const get=async (req,res)=>{
  try{
console.log("Hello")
  }catch(err){
    console.err(err)
  }


}