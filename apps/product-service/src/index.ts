import express, { NextFunction, Request, Response } from "express"
import "./jobs/productCron.ts"
import cors from "cors"
import cookieParser from "cookie-parser"
import router from "./routes/productRoute.js"
import swaggerUi from "swagger-ui-express"
import swaggerDocument from "./swagger-output.json" with { type: "json" };



const app = express()

app.use(
    cors({
        origin: ["http://localhost:3002", "http://localhost:3000"],
        allowedHeaders: ["Authorization", "Content-Type"],
        credentials: true
    })
)

app.use(express.json())
app.use(cookieParser())

app.get('/', (req,res)=>{
    res.send({message: 'Hello Product API'})
})

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument))
app.get("/docs-json", (req,res)=>{
    res.json(swaggerDocument)
})

// Routes
app.use("/api", router)

app.use((err:any, req:Request, res:Response, next:NextFunction)=>{
    console.log(err)
    return res.status(err.status || 500).json({message:err.message || "Internal Server Error!"})
})

const start = async () =>{
    try {
        app.listen(6002, ()=>{
            console.log("Product service is running on 6002")
            console.log('Swagger Docs available at http://localhost:6002/docs')
        })
    } catch (error) {
        console.log(error)
        process.exit(1)
    }
}
start()