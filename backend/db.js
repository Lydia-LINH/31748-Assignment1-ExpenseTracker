const mysql = require('mysql2'); 

const pool = mysql.createPool({
    host: '127.0.0.1',   //ip address of MySQL server
    user: 'root',           // MySQL username
    password: '112233', // database password
    database: 'expense_tracker',
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

console.log(">>> testing database connection...");

pool.getConnection((err, connection) => {
    if (err) {
        console.log("------------------------------------------");
        console.log("error:", err.code); 
        console.log("reason:", err.message);
        console.log("------------------------------------------");
    } else {
        console.log("success! Connected to MySQL database.");
        connection.release();
    }
});

module.exports = pool.promise();