//importations
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";// necessaire lorsque le front et backend n'ont pas le même port
import User from "./models/users.js";


dotenv.config({path: "./config/.env"});
//instance express
const app=express();

//middlewares : app.use() permet de definir une route ou un middleware
app.use(express.json());//Pour mermettre les JSON dans req.body
app.use(cors()); // Pour autoriser les appels entre le front et le backend


//connexion à la base de données
mongoose.connect(process.env.URI)
        .then(()=>console.log("MongoDB connecté ✅"))
        .catch((err)=>console.error("Erreur de connexiom mongoDB ", err));

//Définir les routes
app.get("/", (req, res)=>{ //"/"=http://loclahost/3000  pour tester les routes
    res.send("Bienvenue"); //lorsque quelcun envoie une req pour ouvrir la page localhost, le server lui renvoie Bienvenue
});


//Route pour récupérer tous les utilisateurs
app.get("/api/utilisateurs", async (req,res)=>{
    try{
        const users=await User.find();//récupére tous les utilisateurs
        res.json(users); // renvoit la liste en json
    }catch(error){
        console.error("❌ Erreur GET /api/users :", error);
        res.status(500).json({message:"Erreur lors de la récupération des utilisateurs"});
    }
});

//Route POST pour ajouter un utilisateur
app.post("/api/utilisateurs", async(req, res)=>{
    try{
        //récupére les données du corps de la req
       const {name, age, email, password}=req.body;

       //Créer un nouvelle utilisateur
       const newUser=new User({
        name,
        age,
        email,
        password,
       });

       //Sauvegarder l'utilisateur dans mongoDB
       await newUser.save();

       //Envoyer cette réponse au client
       res.status(201).json({message:"user créé avec succes", user:newUser});
    }catch(error){
        console.error("❌ Erreur POST /api/users :", error)
        res.status(500).json({message:"Erreur lors de l'ajout d'un utilisateur", error});
    }
});

//PUT: modifier un utilisateur par ID
app.put("/api/utilisateurs/:id", async (req, res)=>{
    try{
        const {id}=req.params;//Mettre l'ID dans l'URL
        const {name, age, email, password}=req.body;//Mettre les nouvelles donnees dans le corps de la req

        //Mise à jours
        const updateUser=await User.findByIdAndUpdate(
            id,
            {name, email, age, password},
            {new:true, runValidators:true}//new retourne l'objet modifié et runValidators applique les régles du Schema
        );
        if(!updateUser){
            return res.status(404).json({message:"Utilisateur non trouvé"})
        }
        res.json({message:"Utilisateur mis à jour", user:updateUser});

    }catch(error){
        console.error("❌ Erreur PUT /api/users :", error)
        res.status(500).json({message:"Erruer lors de la mise à jours", error});
        
    }

});

// DELETE : Supprimer un utilisateur par email
app.delete("/api/users/email/:email", async (req, res) => {
    try {
      const { email } = req.params; // récupérer l'email depuis l'URL
  
      const deletedUser = await User.findOneAndDelete({ email });
  
      if (!deletedUser) {
        return res.status(404).json({ message: "Utilisateur non trouvé ❌" });
      }
  
      res.json({ message: `Utilisateur avec l'email ${email} supprimé avec succès ✅` });
    } catch (error) {
      res.status(500).json({ message: "Erreur lors de la suppression ❌", error });
    }
  });
  

//Démarage du server
const PORT=process.env.PORT || 5000;

app.listen(PORT,()=>{
    console.log(`servuer démaré sur le port: ${PORT} ✅ `);
});

