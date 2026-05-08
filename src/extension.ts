import * as vscode from 'vscode';
import * as http from 'http';

export function activate(context: vscode.ExtensionContext) {
  let disposable = vscode.commands.registerCommand('extension.sayHello', async () => {
    try {
      const aiResponse = await callAIYourLocalModel();
      vscode.window.showInformationMessage(aiResponse);
    } catch (error) {
      vscode.window.showErrorMessage(`Erro ao chamar a IA: ${error}`);
    }
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}

// Função para chamar a IA local
function callAIYourLocalModel(): Promise<string> {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      model: 'llama2', // Substitua pelo modelo que você está usando
      prompt: 'Olá, diga algo interessante!',
      stream: false,
    });

    const options = {
      hostname: 'localhost',
      port: 11434,
      path: '/api/generate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json.response || 'Resposta não encontrada');
        } catch (err) {
          reject(new Error('Erro ao parsear resposta da IA'));
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.write(postData);
    req.end();
  });
}
