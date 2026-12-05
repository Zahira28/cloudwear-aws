
const loginForm =
    document.getElementById("loginForm");

const registerForm =
    document.getElementById("registerForm");

const formMessage =
    document.getElementById("formMessage");

function showMessage(message) {
    formMessage.textContent = message;
}

function setLoading(form, loading) {
    const button = form.querySelector(
        'button[type="submit"]'
    );

    if (loading) {
        button.dataset.originalText =
            button.textContent;

        button.textContent = "Please wait...";
        button.disabled = true;
    } else {
        button.textContent =
            button.dataset.originalText;

        button.disabled = false;
    }
}

if (loginForm) {
    loginForm.addEventListener(
        "submit",
        async (event) => {
            event.preventDefault();

            showMessage("");
            setLoading(loginForm, true);

            try {
                const result = await apiRequest(
                    "/auth/login",
                    {
                        method: "POST",
                        auth: false,
                        body: JSON.stringify({
                            email:
                                loginForm.email.value,
                            password:
                                loginForm.password.value
                        })
                    }
                );

                saveToken(result.data.token);

                window.location.replace(
                    "/dashboard.html"
                );

            } catch (error) {
                showMessage(error.message);
            } finally {
                setLoading(loginForm, false);
            }
        }
    );
}

if (registerForm) {
    registerForm.addEventListener(
        "submit",
        async (event) => {
            event.preventDefault();

            showMessage("");

            const password =
                registerForm.password.value;

            const confirmation =
                document.getElementById(
                    "confirmPassword"
                ).value;

            if (password !== confirmation) {
                showMessage(
                    "Passwords do not match"
                );
                return;
            }

            setLoading(registerForm, true);

            try {
                const result = await apiRequest(
                    "/auth/register",
                    {
                        method: "POST",
                        auth: false,
                        body: JSON.stringify({
                            username:
                                registerForm.username.value,
                            email:
                                registerForm.email.value,
                            password
                        })
                    }
                );

                saveToken(result.data.token);

                window.location.replace(
                    "/dashboard.html"
                );

            } catch (error) {
                showMessage(error.message);
            } finally {
                setLoading(registerForm, false);
            }
        }
    );
}