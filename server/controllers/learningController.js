import ApiResponse from "../utils/ApiResponse.js";import ApiError from "../utils/ApiError.js";import asyncHandler from "../utils/asyncHandler.js";import Course from "../models/Course.js";import Lesson from "../models/Lesson.js";import Enrollment from "../models/Enrollment.js";import Progress from "../models/Progress.js";
export const enroll = asyncHandler(async (req, res) => {
    console.log("ENROLL API HIT");
    console.log("ENROLL USER:", req.user.email, "ROLE:", req.user.role);
  // Only students can enroll in courses
  if (req.user.role !== "student") {
    throw new ApiError(403, "Only students can enroll in courses");
  }

  const course = await Course.findOne({
    _id: req.params.id,
    isPublished: true,
  });

  if (!course) {
    throw new ApiError(404, "Published course not found");
  }

  if (course.price > 0) {
    throw new ApiError(402, "This is a paid course and requires payment");
  }

  const enrollment = await Enrollment.findOneAndUpdate(
    {
      student: req.user._id,
      course: course._id,
    },
    {},
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  await Progress.findOneAndUpdate(
    {
      student: req.user._id,
      course: course._id,
    },
    {},
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  return new ApiResponse(res, 201, "Enrolled successfully", {
    enrollment,
  });
});
export const myEnrollments=asyncHandler(async(req,res)=>{const enrollments=await Enrollment.find({student:req.user._id}).populate({path:"course",populate:[{path:"instructor",select:"name"},{path:"category",select:"name"}]});return new ApiResponse(res,200,"Enrollments retrieved",{enrollments});});
export const completeLesson=asyncHandler(async(req,res)=>{const lesson=await Lesson.findById(req.params.id);if(!lesson)throw new ApiError(404,"Lesson not found");const enrollment=await Enrollment.findOne({student:req.user._id,course:lesson.course});if(!enrollment)throw new ApiError(403,"Enroll in this course first");const total=await Lesson.countDocuments({course:lesson.course});const progress=await Progress.findOneAndUpdate({student:req.user._id,course:lesson.course},{$addToSet:{completedLessons:lesson._id}},{new:true,upsert:true,setDefaultsOnInsert:true});progress.percentage=total?Math.round(progress.completedLessons.length/total*100):0;if(progress.percentage===100&&!enrollment.completedAt){enrollment.status="completed";enrollment.completedAt=new Date();await enrollment.save()}await progress.save();return new ApiResponse(res,200,"Lesson marked complete",{progress})});
export const courseProgress=asyncHandler(async(req,res)=>{const progress=await Progress.findOne({student:req.user._id,course:req.params.id});return new ApiResponse(res,200,"Progress retrieved",{progress:progress||{percentage:0,completedLessons:[]}})});
