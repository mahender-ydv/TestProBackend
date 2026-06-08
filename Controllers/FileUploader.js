const fileuploader = async(req , res)=>{
    console.log(req.file);
    console.log("controller fetched");
    res.send("hiiii");
}

module.exports ={fileuploader}