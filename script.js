document.addEventListener ('DOMContentLoaded', () => {

    const palavraInput = document.getElementById('palavraInput');
    const addPalavraBtn = document.getElementById('addPalavraBtn');
    const listaPalavras = document.getElementById('listaPalavras');
    const textoInput = document.getElementById('textoInput');
    const matrizAutomatoDiv = document.getElementById('matrizAutomato');
    const tokensReconhecidosDiv = document.getElementById('tokensReconhecidos');
    const erroPalavraEl = document.getElementById('erroPalavra');

    let dicionario = new Set();
    let automato = {};
    let estadoIdCounter = 1;
    let estadoMap = new Map();


   addPalavraBtn.addEventListener ('click', adicionarPalavra);
    palavraInput.addEventListener('keypress', (e)=>{
        if(e.key == 'Enter'){
            adicionarPalavra();
        }
    });

    textoInput.addEventListener('input', analisarTexto);

    atualizarUI();

    function adicionarPalavra(){
        const palavra = palavraInput.value.toLowerCase().trim();
        erroPalavraEl.textContent = '';
        erroPalavraEl.classList.remove('visible');
        if  (palavra && /^[a-z]+$/.test(palavra)) {
            dicionario.add(palavra);
            palavraInput.value = '';
            atualizarUI();
        } else{
        erroPalavraEl.textContent = "Por favor, digite uma palavra válida (apenas a-z).";
        erroPalavraEl.classList.add('visible');
        }
    }

    function removerPalavra(palavra){
        dicionario.delete(palavra);
        atualizarUI();
    }

    function atualizarUI(){
        listaPalavras.innerHTML = '';
        [...dicionario].sort().forEach(palavra =>{
            const li = document.createElement('li');
            li.textContent = palavra;
            const btn = document.createElement ('button');
            btn.textContent = 'Remover';
            btn.className = 'remover';
            btn.onclick = () => removerPalavra(palavra);
            li.appendChild(btn);
            listaPalavras.appendChild(li);
        });
        construirAutomatoEMatriz();
    }

    function construirAutomatoEMatriz(){
        automato = { transicoes: {}, final: false};
        estadoIdCounter = 1;
        estadoMap.clear();
        estadoMap.set (automato, 'Q0');

        dicionario.forEach(palavra => {
            let noAtual = automato;
            for (const char of palavra){
                if(!noAtual.transicoes[char]){
                    noAtual.transicoes[char] = {transicoes: {}, final: false};
                    estadoMap.set(noAtual.transicoes[char], `Q${estadoIdCounter++}`);  
                }
                noAtual = noAtual.transicoes[char];
            }
            noAtual.final = true;
        });
        desenharMatriz();
    }

    function desenharMatriz(){
        matrizAutomatoDiv.innerHTML = '';
        if(dicionario.size == 0) return;

        const estados = Array.from(estadoMap.values());
        const alfabeto = "abcdefghijklmnopqrstuvwxyz".split('');

        const table = document.createElement('table');

        let headerHtml = '<tr><th>Estado</th>';
        alfabeto.forEach(simbolo => headerHtml += `<th>${simbolo}</th>`);
        headerHtml += '</tr>';
        table.innerHTML = headerHtml;

        estadoMap.forEach((estadoNome, no) =>{
            let rowHtml = `<tr id="estado-${estadoNome}"><td>${estadoNome} ${no.final ? '(Final)' : ''}</td>`;
            alfabeto.forEach(simbolo =>{
                const proximoNo = no.transicoes[simbolo];
                const proximoEstadoNome = proximoNo ? estadoMap.get(proximoNo) : '-';
                rowHtml += `<td id="${estadoNome}-${simbolo}">${proximoEstadoNome}</td>`;
            });
            rowHtml += '</tr>';
            table.innerHTML += rowHtml;
        });

        matrizAutomatoDiv.appendChild(table);
    }

    function analisarTexto() {
        const texto = textoInput.value;
        const tokens = texto.split(/(\s+)/);
        let tokenAtual = tokens[tokens.length - 1];

        document.querySelectorAll('td.highlight-green, td.highlight-red').forEach(td => {
            td.classList.remove('highlight-green', 'highlight-red');
    });

    if (tokenAtual.trim() === '') {
        validarTokensAnteriores(texto);
        return;
    }

    let noAtual = automato;
    let estadoAtualNome = 'Q0';
    let caminhoValido = true;

    for (let i = 0; i < tokenAtual.length; i++){
        const char = tokenAtual[i];
        const proximoNo = noAtual.transicoes[char];

        if(proximoNo){
            const proximoEstadoNome = estadoMap.get(proximoNo);
            const cellId = `${estadoAtualNome}-${char}`;
            const cell = document.getElementById(cellId);
            if(cell) cell.classList.add ('highlight-green');

            noAtual = proximoNo;
            estadoAtualNome = proximoEstadoNome;
        } else{
            caminhoValido = false;
            const cellId = `${estadoAtualNome}-${char}`;
             const cell = document.getElementById(cellId);
            if(cell) cell.classList.add ('highlight-red');
            break;
            }
        }
        validarTokensAnteriores(texto);
    }
    function validarTokensAnteriores(texto) {
        const tokens = texto.trim().split(/\s+/);
        tokensReconhecidosDiv.innerHTML = '';

        tokens.forEach (token =>{
            if (token === '') return;
            let noAtual = automato;
            let reconhecido = true;

            for(const char of token) {
                if (noAtual.transicoes[char]){
                    noAtual = noAtual.transicoes[char];
                }else {
                    reconhecido = false;
                    break;
                }
            }
            if (reconhecido && noAtual.final) {
                 tokensReconhecidosDiv.innerHTML += `<span style="color: green; font-weight: bold;">${token} (Reconhecido)</span> `;
            } else {
                 tokensReconhecidosDiv.innerHTML += `<span style="color: red;">${token} (Rejeitado)</span> `;
            }
        });
    }
});