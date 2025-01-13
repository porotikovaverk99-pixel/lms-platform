document.addEventListener('DOMContentLoaded', function() {
    const loginButton = document.querySelector('.log__btn');

    loginButton.addEventListener('click', async function() {
        const loginInput = document.getElementById('log-login-input').value;
        const passwordInput = document.getElementById('log-password-input').value;

        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Basic ' + btoa(`${loginInput}:${passwordInput}`),
                'login': loginInput
            }
        });

        const result = await response.json();

        if (response.ok) {
            if (result.result == -1) {
                alert("Ошибка при авторизации")
            }
            else {
                window.location.href = '/lms';
            }
        } else {
            alert('Ошибка: ' + result.error);
        }

    });
});
