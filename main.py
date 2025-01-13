import mariadb
import pymysql
import pandas as pd
import openpyxl
from config import BASENAME
from config import HOST
from config import PORT
from config import USER
from config import PASSWORD
import sqlite3
import mysql.connector

base_name = BASENAME
host = HOST
port = PORT
user = USER
password = PASSWORD

def create_tables():
    con = mysql.connector.connect(
        user=user,
        password=password,
        host=host,
        port=port,
        database=base_name
    )
    cursor = con.cursor()
    tests = """ CREATE TABLE IF NOT EXISTS tests(
                                                        id INTEGER PRIMARY KEY, 
                                                        name TEXT, 
                                                        number INTEGER) """
    cursor.execute(tests)
    con.commit()
    questions = """ CREATE TABLE IF NOT EXISTS questions(
                                                                id INTEGER PRIMARY KEY, 
                                                                test INTEGER,
                                                                name TEXT, 
                                                                multiple BOOL,
                                                                number INTEGER,
                                                                FOREIGN KEY (test) REFERENCES tests(id)) """
    cursor.execute(questions)
    con.commit()
    answers = """ CREATE TABLE IF NOT EXISTS answers(
                                                            id INTEGER PRIMARY KEY, 
                                                            question INTEGER,
                                                            name TEXT, 
                                                            correct BOOL,
                                                            number INTEGER,
                                                            FOREIGN KEY (question) REFERENCES questions(id)) """
    cursor.execute(answers)
    con.commit()
    results = """ CREATE TABLE IF NOT EXISTS results(
                                                                    user TEXT, 
                                                                    test INTEGER,
                                                                    date DATE,
                                                                    score INTEGER,
                                                                    max_score INTEGER,
                                                                    FOREIGN KEY (test) REFERENCES tests(id)) """
    cursor.execute(results)
    con.commit()
def insert_tests():
    con = mysql.connector.connect(
        user=user,
        password=password,
        host=host,
        port=port,
        database=base_name
    )
    sql_tests_del = 'DELETE FROM tests'
    sql_tests = 'INSERT INTO tests (id, name, number) values '
    data_tests = create_data_tests()
    cursor = con.cursor()
    cursor.execute(sql_tests_del)
    cursor = con.cursor()
    sql_tests = ('INSERT INTO tests (id, name, number) values (%s, %s, %s)')
    for x in data_tests:
        cursor.execute(sql_tests, x)
        con.commit()
def insert_questions():
    con = mysql.connector.connect(
        user=user,
        password=password,
        host=host,
        port=port,
        database=base_name
    )
    sql_questions = 'INSERT INTO questions (id, test, name, multiple, number) values(%s, %s, %s, %s, %s)'
    data_questions = create_data_questions()
    cursor = con.cursor()
    for x in data_questions:
        cursor.execute(sql_questions, x)
        con.commit()
def insert_answers():
    con = mysql.connector.connect(
        user=user,
        password=password,
        host=host,
        port=port,
        database=base_name
    )
    sql_answers = 'INSERT INTO answers (id, question, name, correct, number) values(%s, %s, %s, %s, %s)'
    data_answers = create_data_answers()
    cursor = con.cursor()
    for x in data_answers:
        cursor.execute(sql_answers, x)
        con.commit()

def delete_questions():
    con = mysql.connector.connect(
        user=user,
        password=password,
        host=host,
        port=port,
        database=base_name
    )
    sql_questions_del = 'DELETE FROM questions'
    with con as db:
        cursor = db.cursor()
        cursor.execute(sql_questions_del)
        db.commit()

def delete_answers():
    con = mysql.connector.connect(
        user=user,
        password=password,
        host=host,
        port=port,
        database=base_name
    )
    sql_answers_del = 'DELETE FROM answers'
    with con as db:
        cursor = db.cursor()
        cursor.execute(sql_answers_del)
        db.commit()

def delete_results():
    con = mysql.connector.connect(
        user=user,
        password=password,
        host=host,
        port=port,
        database=base_name
    )
    sql_answers_del = 'DELETE FROM results'
    with con as db:
        cursor = db.cursor()
        cursor.execute(sql_answers_del)
        db.commit()


def delete_tests():
    con = mysql.connector.connect(
        user=user,
        password=password,
        host=host,
        port=port,
        database=base_name
    )
    sql_answers_del = 'DELETE FROM tests'
    with con as db:
        cursor = db.cursor()
        cursor.execute(sql_answers_del)
        db.commit()
def create_data_tests():
    dataframe = openpyxl.load_workbook("Тесты.xlsx")
    dataframe1 = dataframe.active
    data = []
    for row in range(1, dataframe1.max_row):
        set = ()
        for col in dataframe1.iter_cols(1, dataframe1.max_column):
            set = set + (col[row].value,)
        data.append(set)
    return data
def create_data_questions():
    dataframe = openpyxl.load_workbook("Вопросы.xlsx")
    dataframe1 = dataframe.active
    data = []
    for row in range(1, dataframe1.max_row):
        set = ()
        for col in dataframe1.iter_cols(1, dataframe1.max_column):
            if col[row].value == 'Да':
                set = set + (True,)
            elif col[row].value == 'Нет':
                set = set + (False,)
            else:
                set = set + (col[row].value,)
        data.append(set)
    return data
def create_data_answers():
    dataframe = openpyxl.load_workbook("Ответы.xlsx")
    dataframe1 = dataframe.active
    data = []
    for row in range(1, dataframe1.max_row):
        set = ()
        for col in dataframe1.iter_cols(1, dataframe1.max_column):
            if col[row].value == 'Да':
                set = set + (True,)
            elif col[row].value == 'Нет':
                set = set + (False,)
            else:
                set = set + (col[row].value,)
        data.append(set)
    return data

def get_results():
    con = mariadb.connect(
        user=user,
        password=password,
        host=host,
        port=port,
        database=base_name
    )
    cursor = con.cursor()
    cursor.execute('SELECT user, test, date, score, max_score FROM results')
    results = cursor.fetchall()
    users = []
    tests = []
    dates = []
    scores = []
    max_scores = []
    for x in results:
        users.append(x[0])
        tests.append(x[1])
        dates.append(x[2])
        scores.append(x[3])
        max_scores.append(x[4])
    df = pd.DataFrame({'users': users,
                       'tests': tests,
                       'dates': dates,
                       'scores': scores,
                       'max_scores': max_scores})
    df.to_excel("results.xlsx", index=False)

create_tables()
insert_questions()






