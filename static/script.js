color_grey = "#D2D0D0";
color_purple = "#C4BFEF";
color_green = "#0b9c5f";
color_light_green = "#f7faf8";
color_red = "#ed184a";
color_light_red = "#faf0f0"

var cur_test = null;
var cur_test_id = null;
var cur_btn_id = null;
var btn_test = null;
let answers = [];
var dict;
var total_ans = 0;
var count_ans = 0;
let tests = [];
let head_val = []
let test_graph = [];
var max_graph = 5;
var progress = 0;
var login = '';
var grade = '';

let progress_bar = new ProgressBar("p10", 'bar', [''], [progress]);
progress_bar.draw();




$.ajax({
                url: '/tests',
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ 'value': 1 }),
                success: function(response) {
                    tests = response.result;
                    var element = document.getElementById("nav");

                    const button = document.createElement('button');
                    button.setAttribute('type', 'button');
                    button.setAttribute('id', 'testid' + 'profil');
                    button.classList.add('open-test-modal-btn');
                    button.textContent = "Профиль";
                    button.addEventListener('click', openModal);
                    element.append(button);
                    const line = document.createElement('hr');
                    line.setAttribute('class', 'line');
                    element.append(line);

                    const button1 = document.createElement('button');
                    button1.setAttribute('type', 'button');
                    button1.setAttribute('id', 'testid' + 'instructions');
                    button1.classList.add('open-test-modal-btn');
                    button1.textContent = "Инструкции";
                    button1.addEventListener('click', openModal);
                    element.append(button1);

                    for (i = 0; i < tests.length; i++) {
                        const button = document.createElement('button');
                        button.setAttribute('type', 'button');
                        button.setAttribute('id', 'testid' + tests[i][1]);
                        button.classList.add('open-test-modal-btn');
                        button.textContent = "Тест " + (i + 1);
                        button.addEventListener('click', openModal);
                        element.append(button);


                    }


                },
                error: function(error) {
                    console.log(error);

                }
            });


function get_questions() {

    $.ajax({
                url: '/questions',
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ 'value': 1 }),
                success: function(response) {
                    return response.result;
                },
                error: function(error) {
                    return [];
                }
            });

}

const openBtn = document.querySelectorAll(".open-test-modal-btn");
const modalOpenTest = document.querySelector(".modal-open-test");
const modalCheckTest = document.querySelector(".modal-check-test");
const closeBtn = document.querySelectorAll(".close-modal-btn");
const openTestBtn = document.querySelectorAll(".open-test-btn");

function addQuestion(name_q, id_q, multiple, answers, element, n) {

    total_ans = total_ans + 1;
    var type = "radio"
    if (multiple) {
        type = "checkbox";
    }

    var class_label = "label_answer radio";
    if (multiple) {
        class_label = "label_answer checkbox";
    }

    var Card = $('<div/>', {class: "card"});
    var Question = $('<li/>', {style: "display: inline-flex; width: 690px;" });
    var Question_name = $('<h4/>', { text: n + ". " + name_q, id: "questionid" + id_q});
    var Score = $('<span/>', { class: "score", text: "1/1", id: "scoreid" + id_q, style: "margin-right: 0px; margin-left: auto; visibility: hidden; color: " + color_green});
    Question_name.appendTo(Question);
    Score.appendTo(Question);
    Question.appendTo(Card);

    var Choices = $('<ul/>', { class: 'choices' });

    for (i = 0; i < answers.length; i++) {

        var Choice = $('<li/>', {});
        var Label = $('<label/>', {class: class_label,});
        var Span = $('<span/>', {class: "span", text: answers[i][0]});
        var Input = $('<input/>', {class: "input", type: type, value: "B", name: name_q, id: "answerid" + answers[i][1], click: changeBarChart});

        Input.appendTo(Label);
        Span.appendTo(Label);
        Label.appendTo(Choice);
        Choice.appendTo(Choices);

    }

    Choices.appendTo(Card);
    Card.appendTo(element);

}

function changeBarChart() {
    inputs = document.querySelectorAll(".input");
    labels = document.querySelectorAll(".label_answer");
    spans = document.querySelectorAll(".span");

    let arr_q = [];

    for (i = 0; i < inputs.length; i++) {
        var flag = 1;
        for (j = 0; j < arr_q.length; j++) {
            if (arr_q[j][0] == answers[i][2]) {
            flag = 0;
            break;
            }
        }
        if (flag == 1) {
            arr_q.push([answers[i][2], 0]);
          }
    }
    for (i = 0; i < inputs.length; i++) {
        id_q = answers[i][2];
        if (inputs[i].checked) {
            for (j = 0; j < arr_q.length; j++) {
                if (arr_q[j][0] == id_q) {
                    arr_q[j][1] = 1;
                    break;
                }
            }
        }
    }
    total = arr_q.length;

    count = 0;
    for (i = 0; i < arr_q.length; i++) {
        count = count + arr_q[i][1];
    }
    total_ans = total;
    count_ans = count;

    progress_bar.update([((count / total) * 100).toFixed(0)]);
    element = document.getElementById("percent");

    element.innerHTML = ((count / total) * 100).toFixed(0) + "%";
}

function openModal() {
    const element = document.getElementById("btn_start");
    const element_res = document.getElementById("btn_res");

    if (cur_test == this) {
        return;
            alert(1);
    }

    if (cur_test == null || element.style.display == "block" || element_res.style.display == "block" || cur_btn_id == 'profil' || cur_btn_id == 'instructions') {
        btn_test = this;

        openTest();

        return;

    }

    btn_test = this;
	modalOpenTest.classList.remove("hide");
}

function openModalCheckTest() {
    element = document.getElementById("noanswer");
    element.innerHTML = total_ans - count_ans;

	modalCheckTest.classList.remove("hide");

}

function openProfil() {
    $.ajax({
                url: '/results',
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ 'value': 1 }),
                success: function(response) {
                    results = response.result['results'];
                    login = response.result['login'];
                    grade = response.result['grade'];
                    var element_login = document.getElementById("login");
                    element_login.innerHTML = login;
                    var element_grade = document.getElementById("grade");
                    element_grade.innerHTML = grade;
                    var element1 = document.getElementById("test_scores");
                    element1.innerHTML = "";
                    for (i = 0; i < tests.length; i++) {


                        const button1 = document.createElement('button');
                        var Card = $('<div/>', {class: "card"});
                        button1.setAttribute('type', 'button');
                        button1.textContent = "Тест " + (i + 1) + ": " + tests[i][0];
                        button1.classList.add('open-test-modal-btn');
                        Card.appendTo(element1);

                        const Arrow = document.createElement('div');
                        Arrow.setAttribute("style", "margin-right: 0px; margin-left: auto");
                        Arrow.setAttribute("id", 'testscoreid' + tests[i][1]);
                        Arrow.classList.add('arrow-4');
                        Arrow.addEventListener('click', change_top);
                        const Common_div = document.createElement('div');
                        Common_div.setAttribute("style", "display: inline-flex; width: 690px;");
                        const Arrow_left = document.createElement('span');
                        Arrow_left.classList.add('arrow-4-left');
                        const Arrow_right = document.createElement('span');
                        Arrow_right.classList.add('arrow-4-right');
                        Arrow.append(Arrow_left);
                        Arrow.append(Arrow_right);
                        Common_div.append(button1);
                        Common_div.append(Arrow);

                        const Arrow2 = document.createElement('div');
                        Arrow2.setAttribute("style", "margin-right: 0px; margin-left: auto");
                        Arrow2.setAttribute("id", 'testarrrid' + tests[i][1]);
                        Arrow2.classList.add('arrow-2');
                        Arrow2.setAttribute("style", "margin-top: 15px; margin-left: 50px; ");
                        Arrow2.addEventListener('click', change_right);
                        const Common_div2 = document.createElement('div');
                        Common_div2.setAttribute("style", "display: none");
                        Common_div2.classList.add('common');
                        const Arrow_top = document.createElement('span');
                        Arrow_top.classList.add('arrow-2-top');
                        const Arrow_bottom = document.createElement('span');
                        Arrow_bottom.classList.add('arrow-2-bottom');
                        Arrow2.append(Arrow_top);
                        Arrow2.append(Arrow_bottom);

                        const Arrow3 = document.createElement('div');
                        Arrow3.setAttribute("style", "margin-right: 0px; margin-left: auto");
                        Arrow3.setAttribute("id", 'testarrlid' + tests[i][1]);
                        Arrow3.classList.add('arrow-3');
                        Arrow3.setAttribute("style", "margin-top: 17px; margin-left: 200px; margin-right: -40px");
                        Arrow3.addEventListener('click', change_left);
                        const Arrow_top2 = document.createElement('span');
                        Arrow_top2.classList.add('arrow-3-top');
                        const Arrow_bottom2 = document.createElement('span');
                        Arrow_bottom2.classList.add('arrow-3-bottom');
                        Arrow3.append(Arrow_top2);
                        Arrow3.append(Arrow_bottom2);


                        Card.append(Common_div);
                        const Div = document.createElement('div');
                        Div.setAttribute("style", "display: none; flex-direction: row; margin: 7px");
                        const Progress = document.createElement('canvas');
                        Div.append(Progress);
                        const Text = document.createElement('span');
                        Text.textContent = "Результаты теста, %";
                        Text.setAttribute("style", "display: block; margin-top: 8px; margin-left: 40px; text-align: center; color: #909090; font-size: 15px");

                        Div.setAttribute("id", "Divbar" + tests[i][1]);
                        Progress.setAttribute("id", "progressbar" + tests[i][1]);
                        Common_div2.append(Arrow3);
                        Common_div2.append(Text);
                        Common_div2.append(Arrow2);

                        Card.append(Div);
                        Card.append(Common_div2);

                    }
                    for (var j = 0; j < tests.length; j++) {
                        let headers = [];
                        let values = [];
                        var number = 1;
                        max_number = max_graph;
                        for (var k = 0; k < results.length; k++) {
                            if (results[k][0] == tests[j][1]) {
                                headers.push("№" + number + " (" + (results[k][2] / results[k][3] * 100).toFixed(2) + "%)");
                                values.push((results[k][2] / results[k][3] * 100).toFixed(0));
                                number = number + 1;
                            }
                        }
                        var dict = {'id': tests[j][1], 'headers': headers, 'values': values};
                        head_val.push(dict);
                        let headers2 = [];
                        let values2 = [];
                        var start_index = values.length - max_number;
                        if (start_index < 0) {
                            start_index = 0;
                        }
                        test_graph.push([tests[j][1], start_index]);
                        if (start_index == 0) {
                            element = document.getElementById('testarrlid' + tests[j][1]);
                            childs = element.childNodes;
                            for (var k = 0; k < childs.length; k++) {
                                childs[k].style.background = color_grey;
                            }
                        }
                        if (start_index + max_graph >= values.length) {
                            element = document.getElementById('testarrrid' + tests[j][1]);
                            childs = element.childNodes;
                            for (var k = 0; k < childs.length; k++) {
                                childs[k].style.background = color_grey;
                            }
                        }
                        for (var k = start_index; k < values.length; k++) {
                            headers2.push(headers[k]);
                            values2.push(values[k]);
                        }
                        var progress_bar2 = new Diagram("progressbar" + tests[j][1], 'bar', headers2, values2);
                        progress_bar2.draw();
                    }


                },
                error: function(error) {
                    console.log(error);

                }
            });
}

function openInstructions() {}

function closeModal(modal) {
	modal.classList.add("hide");
}

function checkTest() {

    inputs = document.querySelectorAll(".input");
    labels = document.querySelectorAll(".label_answer");
    spans = document.querySelectorAll(".span");

    let arr_answers = [];

    for (i = 0; i < inputs.length; i++) {
        id_a = inputs[i].id.slice(8, inputs[i].id.length);
        arr_answers.push([id_a, inputs[i].checked]);
    }

    dict_value = {'test': cur_test_id, 'answers': arr_answers}
    $.ajax({
                url: '/check_answers',
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({'value': dict_value }),
                success: function(response) {
                    answers1 = response.result['answers'];
                    max_score = response.result['dict_score']['max_score'];
                    score = response.result['dict_score']['score'];
                    element = document.getElementById("res_score");
                    element.innerHTML = 'Результат: ' + score + "/" + max_score;
                    element.style.display = "block";
                    var id_q = null;
                    for (i = 0; i < inputs.length; i++) {
        id_q = "questionid" + answers1[i][0];
        id_s = "scoreid" + answers1[i][0];
        element_q = document.getElementById(id_q);
        element_s = document.getElementById(id_s);
        element_s.style.visibility = "visible";
        inputs[i].style.pointerEvents = "none";
        labels[i].style.pointerEvents = "none";
        if (inputs[i].checked && answers1[i][2] == 0) {
            spans[i].style.color = color_red;
            inputs[i].style.borderColor = color_red;
            inputs[i].style.color = color_red;
            inputs[i].style.backgroundColor = color_light_red;
            element_s.innerHTML = "0/1";
            element_s.style.color = color_red;
            if (labels[i].className[13] == "c") {
                labels[i].className = labels[i].className + " incorrect-checkbox";
            }
            else {
                labels[i].className = labels[i].className + " incorrect-radio";
            }
        }
        if (answers1[i][2] == 1) {
            if (!inputs[i].checked) {
                element_s.innerHTML = "0/1";
                element_s.style.color = color_red;
            }
            spans[i].style.color = color_green;
            inputs[i].style.borderColor = color_green;
            inputs[i].style.backgroundColor = color_light_green;
            if (labels[i].className[13] == "c") {
                labels[i].className = labels[i].className + " correct-checkbox";
            }
            else {
                labels[i].className = labels[i].className + " correct-radio";
            }
        }
    }

    btn_res = document.getElementById("btn_res");
    btn_res.style.display = "block";
    btn_end = document.getElementById("btn_end");
    btn_end.style.display = "none";
                },

                error: function(error) {
                    return [];
                }
            });

}

function openTest() {
    cur_test = btn_test;
    btn_btn_id = cur_test.id;
    btn_id = btn_btn_id.slice(6, btn_btn_id.length)
    cur_btn_id = btn_id;
    cur_test_id = Number(btn_id);
    const openBtn = document.querySelectorAll(".open-test-modal-btn");
    for (i = 0; i < openBtn.length; i++) {
        openBtn[i].style.color = "black";
    }
    cur_test.style.color = "#4439BD";
    btn_test.style.color = "#4439BD";
    var element = document.getElementById("test1");
    element.innerHTML = '';

    btn_start = document.getElementById("btn_start");
    btn_start.style.display = "block";
    btn_res = document.getElementById("btn_res");
    btn_res.style.display = "none";
    btn_end = document.getElementById("btn_end");
    btn_end.style.display = "none";
    var header = document.getElementById("header");
    header.style.display = "block";
    for (var j = 0; j < tests.length; j++) {
        if (tests[j][1] == Number(cur_test_id)) {
            header.innerHTML = cur_test.innerHTML + ": " + tests[j][0];
            break;
        }
    }
    per = document.getElementById("percent");
    per.style.display = "none";
    bar = document.getElementById("p10");
    bar.style.display = "none";
    total_ans = 0;
    count_ans = 0;
    element = document.getElementById("res_score");
    element.style.display = "none";
    element = document.getElementById("user-icon");
    element.style.display = 'none';
    element = document.getElementById("name");
    element.style.display = 'none';
    var element = document.getElementById("test_scores");
    element.style.display = 'none';
    element = document.getElementById("instructions-div");
    element.style.display = 'none';
    if (btn_id == 'profil') {
        openProfil();
        btn_start = document.getElementById("btn_start");
        btn_start.style.display = "none";
        var header = document.getElementById("header");
        header.style.display = "none";
        element = document.getElementById("user-icon");
        element.style.display = 'block';
        element = document.getElementById("name");
        element.style.display = 'block';
        var element = document.getElementById("test_scores");
        element.style.display = 'block';
    }
    if (btn_id == 'instructions') {
        openInstructions();
        btn_start = document.getElementById("btn_start");
        btn_start.style.display = "none";
        var header = document.getElementById("header");
        header.style.display = "none";
        element = document.getElementById("instructions-div");
        element.style.display = 'block';
    }
}

function restartTest() {
    var element = document.getElementById("test1");
    element.innerHTML = '';
    generate_questions(dict);
    btn_res = document.getElementById("btn_res");
    btn_res.style.display = "none";
    btn_end = document.getElementById("btn_end");
    btn_end.style.display = "block";
    per = document.getElementById("percent");
    per.innerHTML = 0 + "%";
    progress_bar.update([0]);
    element = document.getElementById("res_score");
    element.style.display = "none";
}

function startTest() {

    $.ajax({
                url: '/questions',
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ 'value': cur_test_id }),
                success: function(response) {
                    dict = response.result;
                    generate_questions(dict);
                },

                error: function(error) {
                    return [];
                }
            });

    btn_start = document.getElementById("btn_start");
    btn_start.style.display = "none";
    btn_end = document.getElementById("btn_end");
    btn_end.style.display = "block";
    per = document.getElementById("percent");
    per.style.display = "block";
    bar = document.getElementById("p10");
    bar.style.display = "block";
    var elem = document.getElementById('p10');
    elem.remove();
    var main_div = document.getElementById('main_div');
const progressDiv1 = document.createElement('div');
progressDiv1.setAttribute('id', 'p10');
progressDiv1.setAttribute("style", "display: block; margin-top: 2px; margin-bottom: 0");
main_div.append(progressDiv1);
    let progress_bar = new ProgressBar("p10", 'bar', [''], [0]);
    progress_bar.draw();
    element = document.getElementById("percent");
    element.innerHTML = 0 + "%";
}

function generate_questions(dict) {
    var questions = dict['questions'];
    answers = dict['answers'];
    var element = document.getElementById("test1");
    var j = 0;
    for (k = 0; k < questions.length; k++) {

        var name_q = questions[k][0];
        var id_q = questions[k][1];
        let l_answers = [];

        while (j < answers.length && answers[j][2] == questions[k][1]) {
            l_answers.push([answers[j][0], answers[j][1]]);
            j = j + 1;
        }
        addQuestion(name_q, id_q, questions[k][2], l_answers, element, k + 1);
    }

}

modalOpenTest.addEventListener("click", (e) => closeModal(modalOpenTest));
modalCheckTest.addEventListener("click", (e) => closeModal(modalCheckTest));

for (i = 0; i < closeBtn.length; i++) {
    closeBtn[i].addEventListener("click", closeModal);
    openTestBtn[i].addEventListener("click", closeModal);
    openTestBtn[i].addEventListener("click", openTest);
}

function change_top() {

        if (this.className.slice(7, 8) == "") {

            this.className =  "arrow-4 open";
            var childs = this.parentNode.parentNode.childNodes;
            for (i = 1; i < childs.length; i++) {
                childs[i].style.display = 'flex';

            }

        }
        else {
            this.className =  "arrow-4";
            var childs = this.parentNode.parentNode.childNodes;
            for (i = 1; i < childs.length; i++) {
                childs[i].style.display = 'none';
            }
        }

}

function change_right() {
    test_id = Number(this.id.slice(10, this.id.length));
    var start_index = 0;
    for (var i = 0; i < test_graph.length; i++) {
        if (test_graph[i][0] == test_id) {
            start_index = test_graph[i][1];
        }
    }
    let headers = [];
    let values = [];
    for (var i = 0; i < head_val.length; i++) {
        if (head_val[i]['id'] == test_id) {
            headers = head_val[i]['headers'];
            values = head_val[i]['values'];
        }
    }
    if (start_index + max_graph != values.length && values.length >= max_graph) {
        var start_index2 = Math.min(values.length - max_graph, start_index + max_graph);
        element = document.getElementById('testarrlid' + test_id);
        childs = element.childNodes;
        for (var k = 0; k < childs.length; k++) {
            childs[k].style.background = color_purple;
        }
        if (start_index2 + max_graph == values.length) {
            element = document.getElementById(this.id);
            childs = element.childNodes;
            for (var k = 0; k < childs.length; k++) {
                childs[k].style.background = color_grey;
            }
        }
        for (var j = 0; j < test_graph.length; j++) {
            if(test_graph[j][0] == test_id) {
                test_graph.splice(j, 1);
                break;
            }
        }
        test_graph.push([test_id, start_index2]);
        let headers2 = [];
        let values2 = [];
        for (var k = start_index2; k < start_index2 + max_graph; k++) {
             headers2.push(headers[k]);
             values2.push(values[k]);
        }
        element = document.getElementById("progressbar" + test_id);
        element.remove();
        Div = document.getElementById("Divbar" + test_id);
        const Progress = document.createElement('canvas');
        Div.append(Progress);
        Progress.setAttribute("id", "progressbar" + test_id);
        var progress_bar2 = new Diagram("progressbar" + test_id, 'bar', headers2, values2);
        progress_bar2.draw();
    }

}

function change_left() {
    test_id = Number(this.id.slice(10, this.id.length));
    var start_index = 0;

    for (var i = 0; i < test_graph.length; i++) {
        if (test_graph[i][0] == test_id) {
            start_index = test_graph[i][1];
        }
    }
    let headers = [];
    let values = [];
    for (var i = 0; i < head_val.length; i++) {
        if (head_val[i]['id'] == test_id) {
            headers = head_val[i]['headers'];
            values = head_val[i]['values'];
        }
    }
    if (start_index != 0) {
        var start_index2 = Math.max(0, start_index - max_graph);
        element = document.getElementById('testarrrid' + test_id);
        childs = element.childNodes;
        for (var k = 0; k < childs.length; k++) {
            childs[k].style.background = color_purple;
        }
        if (start_index2 == 0) {
            element = document.getElementById(this.id);
            childs = element.childNodes;
            for (var k = 0; k < childs.length; k++) {
                childs[k].style.background = color_grey;
            }
        }
        let headers2 = [];
        let values2 = [];
        for (var j = 0; j < test_graph.length; j++) {
            if(test_graph[j][0] == test_id) {
                test_graph.splice(j, 1);
                break;
            }
        }
        test_graph.push([test_id, start_index2]);
        for (var k = start_index2; k < start_index2 + max_graph; k++) {
             headers2.push(headers[k]);
             values2.push(values[k]);
        }
        element = document.getElementById("progressbar" + test_id);
        element.remove();
        Div = document.getElementById("Divbar" + test_id);
        const Progress = document.createElement('canvas');
        Div.append(Progress);
        Progress.setAttribute("id", "progressbar" + test_id);
        var progress_bar2 = new Diagram("progressbar" + test_id, 'bar', headers2, values2);
        progress_bar2.draw();
    }
}








