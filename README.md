This is an express.js server that is deployed through an Azure web app. The CSV files are stored in an Azure storage blob.
The server receives a fetch API request from the client with the CSV file name.
The CSV file is read through a blob stream, converted to a string, parsed with the csvParse() method from d3.js, and then returned to the client.
