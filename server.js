require("dotenv").config();

const { csvParse } = require("d3-dsv");
const express = require("express");
const { BlobServiceClient } = require("@azure/storage-blob");

const app = express();
const PORT = process.env.PORT || 4000;

//middleware for parsing JSON data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Azure Blob Storage
const containerName = "datasets";
const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
const blobService = BlobServiceClient.fromConnectionString(connectionString);

//API endpoint for rendering data from CSV files
app.post("/retrieveCSV", async (req, res) => {
  try {
    const container = blobService.getContainerClient(containerName);
    const blob = container.getBlobClient(req.body.filename);

    //validate that the blob exists
    const exists = await blob.exists();
    if(!exists) {
      res.json({ error: "File not found."});
    }

    //download blob as a stream
    const blobStream = await blob.download();
    const results = [];

    //add each row of file stream to results array
    for await (const row of blobStream.readableStreamBody) {
      results.push(row);
    }

    //convert results array to a string
    const csvString = Buffer.concat(results).toString('utf8').replace(/^\uFEFF/, '');

    //parse csv string with d3.csvParse() method
    const parsedData = csvParse(csvString);

    //return the parsed data to the client
    res.json(parsedData);

  }
  catch(error){
    console.log(error);
  }
});

app.listen(PORT, () => console.log("server online"));