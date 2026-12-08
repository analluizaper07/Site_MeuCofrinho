function salvarCadastro() {

    // pegar os dados dos ids
    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const dataNascimento = document.getElementById("dataNascimento").value;
    const senha = document.getElementById("senha").value;
    const mensagem = document.getElementById("mensagem");

    // valida o nome
    if (nome === "") {
        mensagem.textContent = "Preencha o nome Completo";
        return;
    }

    //verifica o email
    const verificaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!verificaEmail.test(email)) {
        mensagem.textContent = "Digite um email valido";
        return;
    }

    //valida a data de nascimento
    if (dataNascimento === "") {
        mensagem.textContent = "Preencha a data de nascimento";
        return;
    }

    //verifica se a data inserida é maior que a data atual
    if (new Date(dataNascimento) > new Date()) {
        return erro("A data de nascimento não pode ser no futuro.");
    }

    //verifica se a senha esta conforme o que foi pedido
    if (senha.length < 8) {
        mensagem.textContent = "A senha tem menos de 8 caracteries";
        return;
    } else if (senha.length > 10) {
        mensagem.textContent = "A senha tem mais de 10 caracteries";
        return;
    }

    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    //salva
    usuarios.push({ nome: nome, email: email, dataNascimento: dataNascimento, senha: senha });
    localStorage.setItem("usuarios", JSON.stringify(usuarios));

    mensagem.textContent = "Cadastro realizado com sucesso!";
    document.getElementById("formCadastrar").reset();
    window.location.href = "index.html";
}