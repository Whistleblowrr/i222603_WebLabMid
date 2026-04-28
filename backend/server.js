const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const tasksRoute = require('./routes/tasks');
const volsRoute = require('./routes/volunteers');
const aggregateStats = require('./stats.aggregate');

const app = express();
app.use(cors());
app.use(express.json());

const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/relief-portal';
mongoose.connect(MONGO).then(()=>console.log('Mongo connected')).catch(err=>console.error(err));

app.use('/api/tasks',tasksRoute);
app.use('/api/volunteers',volsRoute);

app.get('/api/stats', async (req,res)=>{
  try{
    const stats = await aggregateStats();
    res.json(stats);
  }catch(err){ res.status(500).json({error:err.message}); }
});

// unmatched routes
app.use((req,res)=>{ res.status(404).json({error:'Route not found'}); });

const PORT = process.env.PORT || 4000;
app.listen(PORT,()=>console.log('Server running on '+PORT));
