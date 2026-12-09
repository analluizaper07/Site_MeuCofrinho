function entrar() {

    //adicionando o trim para espacoes em branco e o toLoweCase para padronizacao em minuscula (como metodo de seguranca)
        const email = document.getElementById("email").value.trim().toLowerCase();
        const senha = document.getElementById("senha").value;
        const mensagem = document.getElementById("mensagem");

        //ve se preencheu os campos
        if (!email || !senha) {
            mensagem.textContent = "Preencha email e senha.";
            return;
        }

    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    const usuario = usuarios.find((u) => u.email === email && u.senha === senha);

    if (!usuario) {
        mensagem.textContent = "Email ou senha incorretos";
        return;
    }

    //salva a sessão ativa sem apagar a lista de usuarios cadastrados
    localStorage.setItem("usuarioLogado", JSON.stringify(usuario));
    window.location.href = "inicio.html";
}