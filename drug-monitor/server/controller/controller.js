let Drugdb = require('../model/model');
const Purchase = require('../model/purchase'); // Thêm dòng này

// creates and saves a new drug
exports.create = (req,res)=>{
    if(!req.body){
        res.status(400).send({ message : "Content cannot be emtpy!"});
        return;
    }
    const drug = new Drugdb({
        name : req.body.name,
        card : req.body.card,
        pack: req.body.pack,
        perDay : req.body.perDay,
        dosage : req.body.dosage
    });
    drug
        .save(drug)
        .then(data => {
            console.log(`${data.name} added to the database`) 
            res.redirect('/manage');
        })
        .catch(err =>{
            res.status(500).send({
                message : err.message || "There was an error while adding the drug"
            });
        });
}

// can either retrieve all drugs from the database or retrieve a single drug
exports.find = (req,res)=>{
    if(req.query.id){
        const id = req.query.id;
        Drugdb.findById(id)
            .then(data =>{
                if(!data){
                    res.status(404).send({ message : "Can't find drug with id: "+ id})
                }else{
                    res.send(data)
                }
            })
            .catch(err =>{
                res.status(500).send({ message: "Error retrieving drug with id: " + id})
            })
    }else{
        Drugdb.find()
            .then(drug => {
                res.send(drug)
            })
            .catch(err => {
                res.status(500).send({ message : err.message || "An error occurred while retriving drug information" })
            })
    }
}

// edits a drug selected using its  ID
exports.update = (req,res)=>{
    if(!req.body){
        return res
            .status(400)
            .send({ message : "Cannot update an empty drug"})
    }
    const id = req.params.id;
    Drugdb.findByIdAndUpdate(id, req.body, { useFindAndModify: false})
        .then(data => {
            if(!data){
                res.status(404).send({ message : `Drug with id: ${id} cannot be updated`})
            }else{
                res.send(data);
            }
        })
        .catch(err =>{
            res.status(500).send({ message : "Error in updating drug information"})
        })
}

// deletes a drug using its drug ID
exports.delete = (req,res)=>{
    const id = req.params.id;
    Drugdb.findByIdAndDelete(id)
        .then(data => {
            if(!data){
                res.status(404).send({ message : `Cannot Delete drug with id: ${id}. Pls check id`})
            }else{
                res.send({
                    message : `${data.name} was deleted successfully!`
                })
            }
        })
        .catch(err =>{
            res.status(500).send({
                message: "Could not delete Drug with id=" + id
            });
        });
}

// purchase drugs
exports.purchase = (req, res) => {
    const id = req.params.id;
    const quantity = Number(req.body.quantity);

    if (!quantity || quantity <= 0) {
        return res.status(400).send({ message: "Invalid quantity!" });
    }

    Drugdb.findById(id)
        .then(drug => {
            if (!drug) {
                return res.status(404).send({ message: "Drug not found!" });
            }
            if (drug.card < quantity) {
                return res.status(400).send({ message: "Not enough cards in stock!" });
            }
            drug.card -= quantity;
            return Promise.all([drug.save(), drug]);
        })
        .then(([updatedDrug, drug]) => {
            // Lưu lịch sử mua
            const purchase = new Purchase({
                drugId: drug._id,
                drugName: drug.name,
                quantity: quantity
            });
            return purchase.save().then(() => updatedDrug);
        })
        .then(updatedDrug => {
            res.send({ message: `Purchased ${quantity} cards of ${updatedDrug.name} successfully!` });
        })
        .catch(err => {
            res.status(500).send({ message: err.message || "Purchase failed!" });
        });
};