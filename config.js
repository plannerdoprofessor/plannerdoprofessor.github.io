/* Configuração do Planner do Professor.
   googleClientId: o "ID do cliente OAuth" criado no Google Cloud (tipo Aplicativo da Web).
   Ele só identifica o app — cada professor entra com a PRÓPRIA conta e os dados vão para o Drive DELE. */
window.PLANNER_CONFIG = {
  googleClientId: '292340630955-14q1h8fp7eor03s5fucdovevg5h3pcj4.apps.googleusercontent.com',
  // Porteiro de licenças (chave única por venda). Guarda só o e-mail de quem ativou e as datas.
  licencaUrl: 'https://script.google.com/macros/s/AKfycbxAs7_RT4wAd0_rFZXcMNpZPdz0WA-EVMgMr9kpyV4NT1KzJ2Ebn3fWkZZbkfQjBmZW/exec'
};
