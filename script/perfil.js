let usuario = null;
try {
    usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
} catch (erro) {
    usuario = null;
}

//verifica se tem alguem logado
if (!usuario) {
    window.location.href = 'index.html';
} else {
    document.getElementById('nome').value = usuario.nome;
    document.getElementById('email').value = usuario.email;
    document.getElementById('dataNascimento').value = usuario.dataNascimento; // formato 2005-10-24
}