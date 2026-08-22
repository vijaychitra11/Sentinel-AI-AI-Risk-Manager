import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();
app.use(cors());
app.use(express.json());

const transactions = [
  {id:"TXN-1001",amount:1299,riskScore:8,level:"LOW"},
  {id:"TXN-1002",amount:48500,riskScore:91,level:"HIGH"},
  {id:"TXN-1003",amount:7500,riskScore:32,level:"LOW"},
  {id:"TXN-1004",amount:18900,riskScore:68,level:"MEDIUM"},
  {id:"TXN-1005",amount:62000,riskScore:96,level:"HIGH"},
  {id:"TXN-1006",amount:3400,riskScore:18,level:"LOW"}
];

function riskModel(x){
  let score=0;
  const factors=[];
  if(x.amount>=50000){score+=25;factors.push("large amount")}
  else if(x.amount>=20000){score+=15;factors.push("elevated amount")}
  if(x.velocity>=8){score+=25;factors.push("high transaction velocity")}
  else if(x.velocity>=4){score+=12;factors.push("elevated velocity")}
  if(x.accountAgeDays<7){score+=20;factors.push("new account")}
  else if(x.accountAgeDays<30){score+=10;factors.push("young account")}
  if(x.deviceTrust<.35){score+=20;factors.push("low device trust")}
  else if(x.deviceTrust<.6){score+=10;factors.push("moderate device trust")}
  if(x.international){score+=8;factors.push("international payment")}
  if(x.previousChargebacks>=2){score+=20;factors.push("previous chargebacks")}
  else if(x.previousChargebacks===1){score+=8;factors.push("previous chargeback")}
  score=Math.min(99,score);
  const level=score>=70?"HIGH":score>=40?"MEDIUM":"LOW";
  const recommendation=level==="HIGH"
    ?"Step-up verification and hold fulfillment for manual review."
    :level==="MEDIUM"
    ?"Request additional verification before fulfillment."
    :"Allow transaction and continue passive monitoring.";
  return {riskScore:score,level,recommendation,factors:factors.length?factors:["no major risk signals"]};
}

app.get("/api/health",(req,res)=>res.json({ok:true,message:"Sentinel AI backend is running"}));
app.get("/api/transactions",(req,res)=>res.json(transactions));
app.get("/api/dashboard",(req,res)=>res.json({
  total:10000,highRisk:742,precision:91.4,recall:87.8,
  trend:[
    {day:"Mon",risk:35},{day:"Tue",risk:42},{day:"Wed",risk:38},
    {day:"Thu",risk:56},{day:"Fri",risk:48},{day:"Sat",risk:63},{day:"Sun",risk:51}
  ]
}));
app.post("/api/risk-score",(req,res)=>{
  const x={
    amount:Number(req.body.amount||0),
    velocity:Number(req.body.velocity||0),
    accountAgeDays:Number(req.body.accountAgeDays||0),
    deviceTrust:Number(req.body.deviceTrust??.5),
    international:Boolean(req.body.international),
    previousChargebacks:Number(req.body.previousChargebacks||0)
  };
  res.json(riskModel(x));
});
const PORT=process.env.PORT||5000;
app.listen(PORT,()=>console.log(`Sentinel AI API running on http://localhost:${PORT}`));
