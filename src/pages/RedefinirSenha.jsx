import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function RedefinirSenha() {
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [erro, setErro] = useState('')
  const [pronto, setPronto] = useState(false)
  const [carregando, setCarregando] = useState(false)

  function senhaForte(s) {
    return s.length >= 8 && /[A-Z]/.test(s) && /[a-z]/.test(s) && /[0-9]/.test(s) && /[^A-Za-z0-9]/.test(s)
  }

  async function salvar(e) {
    e.preventDefault()
    if (!senhaForte(senha)) {
      setErro('Senha precisa de 8+ caracteres, maiúscula, minúscula, número e símbolo.')
      return
    }
    if (senha !== confirmar) {
      setErro('As senhas não conferem.')
      return
    }
    setCarregando(true)
    setErro('')
    const { error } = await supabase.auth.updateUser({ password: senha })
    setCarregando(false)
    if (error) setErro('Link expirado. Pede um novo em Recuperar acesso.')
    else setPronto(true)
  }

  return (
    <main className="tela-login">
      <h1>Criar nova senha</h1>
      {pronto ? (
        <>
          <p>Senha alterada com sucesso.</p>
          <a href="/login">Entrar</a>
        </>
      ) : (
        <form onSubmit={salvar}>
          <label>Nova senha</label>
          <input type="password" value={senha} onChange={e => setSenha(e.target.value)} required />

          <label>Confirmar senha</label>
          <input type="password" value={confirmar} onChange={e => setConfirmar(e.target.value)} required />

          {erro && <p className="erro">{erro}</p>}

          <button className="botao-verde" disabled={carregando}>
            {carregando ? 'Salvando...' : 'Salvar nova senha'}
          </button>
        </form>
      )}
    </main>
  )
}
