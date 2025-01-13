from flask import Flask,render_template, request, jsonify
from config import BASENAME
from config import HOST
from config import PORT
from config import USER
from config import PASSWORD
import requests
import base64
import sqlite3

import datetime
import mysql.connector

global user_login
global user_grade
user_login = ""
user_grade = ""

base_name = BASENAME
host = HOST
port = PORT
user = USER
password = PASSWORD

app = Flask(__name__,template_folder="templates")

@app.route("/", methods=["GET","POST"])
def process():
	return render_template('login.html')

@app.route("/lms", methods=["GET","POST"])
def process_lms():
	return render_template('index.html')

@app.route('/login', methods=["GET","POST"])
def process_login():
	url = "https://iotdatahub.online/iot_lk/api/check_user_creds"
	data = {
		"Authorization": request.headers["Authorization"]
	}
	response = requests.post(url, headers=data)
	global user_login
	global user_grade
	user_login = request.headers["login"]
	user_grade = response.json()['access']
	if response.status_code == 200:
		return jsonify(result=0)
	else:
		return jsonify(result=-1)

@app.route('/tests', methods=["POST"])
def process_tests():
	con = mysql.connector.connect(
		user=user,
		password=password,
		host=host,
		port=port,
		database=base_name
	)
	cursor = con.cursor()
	cursor.execute('SELECT name, id FROM tests ORDER BY number')
	tests = cursor.fetchall()
	print(tests)
	data = request.get_json()  # retrieve the data sent from JavaScript
	return jsonify(result=tests)  # return the result to JavaScript


@app.route('/results', methods=['POST'])
def process_results():
	con = mysql.connector.connect(
		user=user,
		password=password,
		host=host,
		port=port,
		database=base_name
	)
	cursor = con.cursor()
	cursor.execute('SELECT test, date, score, max_score FROM results WHERE user = %s ORDER BY test, date', (user_login,))
	results = cursor.fetchall()
	data = request.get_json() # retrieve the data sent from JavaScript
	return jsonify(result={'results': results, 'login': user_login, 'grade': user_grade}) # return the result to JavaScript

@app.route('/questions', methods=['POST'])
def process_questions():
	data = request.get_json() # retrieve the data sent from JavaScript
	con = mysql.connector.connect(
		user=user,
		password=password,
		host=host,
		port=port,
		database=base_name
	)
	cursor = con.cursor()
	cursor.execute('SELECT name, id, multiple FROM questions WHERE test = %s ORDER BY number', (data['value'],))
	questions = cursor.fetchall()
	cursor.execute(
		'SELECT a.name, a.id, a.question, a.correct FROM answers a, questions q WHERE a.question = q.id and q.test = %s ORDER BY a.question, a.number',
		(data['value'],))
	answers = cursor.fetchall()
	dict = {'questions': questions, 'answers': answers}
	return jsonify(result=dict)

@app.route('/check_answers', methods=['POST'])
def process_check():
	dt_now = datetime.datetime.now()
	data = request.get_json() # retrieve the data sent from JavaScript
	dict_value = data['value']
	test_value = dict_value['test']
	answers_value = dict_value['answers']
	con = mysql.connector.connect(
		user=user,
		password=password,
		host=host,
		port=port,
		database=base_name
	)
	cursor = con.cursor()
	cursor.execute(
		'SELECT a.question, a.id, a.correct FROM answers a, questions q WHERE a.question = q.id and q.test = %s ORDER BY a.question, a.number',
		(test_value,))
	answers = cursor.fetchall()
	dict_score = check_answers(answers_value, answers)
	sql_results = 'INSERT INTO results (user, test, date, score, max_score) values(%s, %s, %s, %s, %s)'
	data_results = [(user_login, test_value, dt_now, dict_score["score"], dict_score["max_score"])]
	cursor = con.cursor()
	for x in data_results:
		cursor.execute(sql_results, x)
		con.commit()
	return jsonify(result={'answers': answers, 'dict_score': dict_score})


def check_answers(answers_value, answers_table):
	results = {}
	for i in range(0, len(answers_table)):
		results[answers_table[i][0]] = 1
	max_score = len(results)
	score = 0
	for i in range(0, len(answers_table)):
		if answers_value[i][1] == False and answers_table[i][2] == 1:
			results[answers_table[i][0]] = 0
		if answers_value[i][1] == True and answers_table[i][2] == 0:
			results[answers_table[i][0]] = 0
	for k in results.keys():
		score += results[k]
	return {'max_score': max_score, 'score': score}

if __name__ == '__main__':
	app.run(debug=True)


