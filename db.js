import mongoose from "mongoose"

const connect = async() =>{
    try{
        const reult = await mongoose.connect(process.env.MONGODB_URL)
        if(reult){
            console.log("Database is connected")
        }
    }catch(error){
        console.log("Database is not connected", error)
    }
}

export default connect