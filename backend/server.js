const express = require("express");
const mysql = require("mysql2");

const app = express();
const cors = require("cors");

app.use(cors());
app.use(express.json());

app.use(express.static("public"));

// app.use(express.urlencoded({ extended: true }));

const db = mysql.createConnection({
	host: "localhost",
	user: "root",
	password: "9177@Trisha",
	port:"3306",
	database: "student_db",
});

db.connect((error) => {
	if (error) {
		console.log("Database connection failed:", error.message);
		return;
	}
	console.log("Database connection is successfull");
});

app.listen(3000, () => {
	console.log("The server is running on the port 3000");
});

app.post("/addStudent", (req, res) => {
	console.log(req.body);

	const { userId, name, email, password } = req.body;

	const sql1 = `SELECT * FROM student_register WHERE email = ?`;

	db.query(sql1, [email], (error, result) => {
		if (error) {
			return res.status(500).json({
				message: "Unable to check email",
			});
		}

		// Check whether email already exists
		if (result.length > 0) {
			return res.status(409).json({
				message: "Email already exists",
			});
		}

		// If email does not exist, insert student
		const sql = `
            INSERT INTO student_register (userId, name, email, password)
            VALUES (?, ?, ?, ?)
        `;

		db.query(sql, [userId, name, email, password], (error, result) => {
			if (error) {
				return res.status(500).json({
					message: "Unable to register student",
				});
			}

			res.status(201).json({
				message: "Student registered successfully",
				id: result.insertId,
			});
		});
	});
});

app.get("/allStudents", (req, res) => {
	const sql = "SELECT * FROM student_register";

	db.query(sql, (error, result) => {
		if (error) {
			return res.status(500).json({
				message: "Unable to fetch students",
			});
		}

		res.json(result);
	});
});

app.put("/students/:id", (req, res) => {
	const { name, email } = req.body;
	const { id } = req.params;

	const sql = `
        UPDATE student_register
        SET name = ?, email = ?
        WHERE  userId= ?
    `;

	db.query(sql, [name, email, id], (error, result) => {
		if (error) {
			return res.status(500).json({
				message: "Unable to update student",
			});
		}

		if (result.affectedRows === 0) {
			return res.status(404).json({
				message: "Student not found",
			});
		}

		res.json({
			message: "Student updated successfully",
		});
	});
});

app.delete("/students/:id", (req, res) => {
	const { id } = req.params;

	const sql = "DELETE FROM student_register WHERE userId = ?";

	db.query(sql, [id], (error, result) => {
		if (error) {
			return res.status(500).json({
				message: "Unable to delete student",
			});
		}

		if (result.affectedRows === 0) {
			return res.status(404).json({
				message: "Student not found",
			});
		}

		res.json({
			message: "Student deleted successfully",
		});
	});
});

app.post("/login", (req, res) => {
	const { email, password } = req.body;

	const sql = `
        SELECT userId,name,email  FROM student_register
        WHERE email = ? AND password = ?
    `;

	db.query(sql, [email, password], (error, result) => {
		if (error) {
			return res.status(500).json({
				message: "Unable to login",
			});
		}

		if (result.length === 0) {
			return res.status(401).json({
				message: "Invalid email or password",
			});
		}

		res.status(200).json({
			message: "Login successful",
			student: result[0],
		});
	});
});

app.post("/addTodo", (req, res) => {
	const { todoId, todoName, active } = req.body;

	const sql = `
        INSERT INTO todos (todoId, todoName, active)
        VALUES (?, ?, ?)
    `;

	db.query(sql, [todoId, todoName, active], (error, result) => {
		if (error) {
			console.log(error);

			return res.status(500).json({
				message: "Unable to add todo",
			});
		}

		res.status(201).json({
			message: "Todo added successfully",
		});
	});
});

app.get("/allTodos", (req, res) => {
	const sql = "SELECT * FROM todos ORDER BY todoId DESC";

	db.query(sql, (error, result) => {
		if (error) {
			console.log(error);

			return res.status(500).json({
				message: "Unable to fetch todos",
			});
		}

		res.status(200).json({
			message: "Todos fetched successfully",
			todos: result,
		});
	});
});

app.put("/updateTodo/:todoId", (req, res) => {
	const { todoId } = req.params;
	const { active } = req.body;

	const sql = "UPDATE todos SET active = ? WHERE todoId = ?";

	db.query(sql, [active, todoId], (error, result) => {
		if (error) {
			console.log(error);
			return res.status(500).json({
				message: "Unable to update todo",
			});
		}

		if (result.affectedRows === 0) {
			return res.status(404).json({
				message: "Todo not found",
			});
		}

		res.status(200).json({
			message: "Todo status updated successfully",
		});
	});
});

app.delete("/deleteTodo/:todoId", (req, res) => {
	const { todoId } = req.params;

	const sql = "DELETE FROM todos WHERE todoId = ?";

	db.query(sql, [todoId], (error, result) => {
		if (error) {
			console.log(error);
			return res.status(500).json({
				message: "Unable to delete todo",
			});
		}

		if (result.affectedRows === 0) {
			return res.status(404).json({
				message: "Todo not found",
			});
		}

		res.status(200).json({
			message: "Todo deleted successfully",
		});
	});
});
