import express from "express";
import pg from 'pg';
import cors from 'cors'
const app = express();
let visited_countries = [];
let users = []
let allCountry = [];
const port = 3000;
app.use(cors());
app.use(express.json())
const db = new pg.Client({
  user:"postgres",
  host: "localhost",
  database:"postgres",
  password:"superuser",
  port:5432,
});
db.connect()

   db.query('select * from countrys' , (err,res) => {
    if(err){
      console.log(err)
    } else{
      allCountry = res.rows
    }
  })
 



app.get('/' , (req , res) => {
  
  db.query('select * from visited_countries join users on visited_countries.user_id = users.id' , (err,result) => {
    if(err){
      console.log(err)
    } else{
      visited_countries = result.rows
    }
})
  db.query('select * from users' , (err,result) => {
  if(err){
    console.log(err)
  } else{
     users = result.rows
  }
})

  res.json({visited_countries,users})   
})

app.post('/add' , async (req , res) => {
  
  let addCountry = req.body;
  console.log(addCountry)
  const visit = allCountry.find(item => {return item.countries.toLowerCase().trim() == addCountry.newCountry.toLowerCase().trim()})
    if(visit){
       await db.query('insert into visited_countries(country_code,id,user_id) values($1,$2,$3)',[visit.country_code,visited_countries.length + 1,addCountry.id],(err,result) => {
      if(err){
        res.json('onem bar')        
      } else{
        res.json('ok')
      }
    }) 
    } else{
      res.json('onun yaly yok')
    }
    
  } 
)


app.post('/search', async (req, res) => {
  const searchCountry = req.body.newCountry; 
  let search = []
  if(searchCountry.length > 2){
    try {
    const result = await db.query(
      "SELECT countries FROM countrys WHERE LOWER(countries) LIKE '%' || $1 || '%'",
      [searchCountry]
    );
    result.rows.forEach(element => {
      search.push(element.countries.trim())
    });
    res.json(search);

  } catch (err) {
    res.status(500).send('Ошибка при поиске страны');
  }
  }
});

app.post('/user', async (req,res) => {
  const newUser = req.body.newUser;
  await db.query('insert into users (name,color) values ($1,$2)' , [newUser.name , newUser.color], (err,result) => {
    if(err){
      res.json('basga renk sayla')
    } else{
      res.json('ok')
    }
  })
})
app.listen(port,
  console.log(`running port : ${port}`)
)