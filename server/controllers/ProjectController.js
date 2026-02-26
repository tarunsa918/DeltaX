import Issue from "../models/Issue.js";
import Project from "../models/Project.js";
import User from "../models/User.js";

export const createProject = async(req,res)=>{
    try{
        const {name} = req.body;
    
    if(!name){
        return res.status(400).json({message:"Project name required"});
    }

    const project = await Project.create({
        name,
        owner:req.user,
        members:[req.user],
    });
    res.status(201).json(project);


}catch(error){
    res.status(500).json({message:error.message});
    }
}

export const getProjects = async (req,res)=>{
    try{
        const projects = await Project.find({
            members:req.user,
        }).populate("owner","name email");
        res.json(projects);
    }catch(err){
        console.error(err);
    res.status(500).json({message:err.message})

    }
};

export const addMember= async(req,res)=>{
    try{
        

        const{email} = req.body;
        const {projectId}= req.params;
console.log("Params ID:", req.params.projectId);
        //Finding the project hehe

       

        const project = await Project.findById(projectId);
         console.log("Logged user:", req.user);
        console.log("Project owner:", project.owner.toString());

        if(!project){
            return res.status(404).json({message:"Project not found"});
        }
        //Check owner
        if(project.owner.toString()!==req.user._id.toString()){
            return res.status(403).json({message:"Only owner can add members"});
        }
        //finding the user with the email
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({message:"User not found"});
        }

        //checking if the user already exists
        if(project.members.includes(user._id)){
            return res.status(400).json({message:"User already a member"})
        }
        project.members.push(user._id);
        await project.save();
        res.json({message:"Member added successfully ",project})


    }catch(err){
        res.status(500).json({message:err.message})
    }
}
export const removeMember= async (req,res)=>{
    try{
        const{projectId}= req.params;
        const{email}= req.body;

        //finding the project from which we have to remove the member'
        const project =await Project.findById(projectId);
        if(!project){
            return res.status(404).json({message:"Project not found"});
        }
        //checking if the current user is the owner of the project
        if(project.owner.toString()!==req.user._id.toString()){
            return res.status(403).json({message:"Only owner can remove the members"});
        }
        //finding user by the given email
        const userToRemove = await User.findOne({email});
        if(!userToRemove){
            return res.status(404).json({message:"User not found"});
        }

        //preventing the owner from removing himself
        if(userToRemove._id.toString()===project.owner.toString()){
            return res.status(400).json({message:"Owner can't be removed"});
        }
        //checking if the user is the member
        if(!project.members.includes(userToRemove._id)){
            return res.status(400).json({message:"User is not a member"});
        }
        //finally removing the member
        project.members = project.members.filter(
            (memberId)=>memberId.toString()!==userToRemove._id.toString()
        );
        await project.save()
        res.json({message:"Member removed successfully",project})
    }catch(err){
        res.status(500).json({message:err.message});
    }
}
export const getSingleProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId)
      .populate("owner", "name email")
      .populate("members", "name email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    console.log("req.user =>", req.user);
    console.log("project.owner =>", project.owner);
    console.log("project.members =>", project.members);

    const userId = req.user._id?.toString() || req.user.id;

    // Check owner
    const isOwner = project.owner._id?.toString() === userId;

    // Check member
    const isMember = project.members.some(
      (member) => member._id.toString() === userId
    );

    // Deny if neither
    if (!isOwner && !isMember) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(project);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const createIssue = async (req, res) => {
  try {
    const { title, description, priority, projectId, assignedTo } = req.body;

    // Check required fields
    if (!title || !projectId) {
      return res.status(400).json({ message: "Title and projectId are required" });
    }

    // Find project
    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const userId = req.user._id.toString();

    // Check if user is owner
    const isOwner = project.owner.toString() === userId;

    // Check if user is member
    const isMember = project.members.some(
      (memberId) => memberId.toString() === userId
    );

    if (!isOwner && !isMember) {
      return res.status(403).json({ message: "You are not part of this project" });
    }

    // If assignedTo provided → check user exists
    if (assignedTo) {
      const user = await User.findById(assignedTo);
      if (!user) {
        return res.status(404).json({ message: "Assigned user not found" });
      }
    }

    // Create issue
    const issue = await Issue.create({
      title,
      description,
      priority,
      project: projectId,
      assignedTo,
      createdBy: req.user._id,
    });

    res.status(201).json(issue);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};