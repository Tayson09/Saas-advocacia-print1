import { test, expect, goToRoute } from './support/electron'
import { DEFAULT_USER, mockLoginSuccess } from './support/mocks'
import type { Page, Route } from '@playwright/test'

function fulfillJson(route: Route, status: number, body: unknown): Promise<void> {
  return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
}

const MOCK_PROCESS = {
  id: 'proc-e2e-1',
  cnj: '1234567-89.2026.8.26.0100',
  client: { id: 'cli-e2e-1', name: 'João Silva' },
  responsibleLawyer: { id: DEFAULT_USER.id, name: DEFAULT_USER.name }
}

const MOCK_CLIENT = { id: 'cli-e2e-1', name: 'João Silva' }

const MOCK_ASSIGNEE = { id: DEFAULT_USER.id, name: DEFAULT_USER.name, role: 'ADMIN' }

async function mockDependencies(page: Page): Promise<void> {
  await page.route('**/api/process', (r) => fulfillJson(r, 200, { data: [MOCK_PROCESS] }))
  await page.route('**/api/clients', (r) => fulfillJson(r, 200, { clients: [MOCK_CLIENT] }))
  await page.route('**/api/user/available-assignees', (r) =>
    fulfillJson(r, 200, { users: [MOCK_ASSIGNEE] })
  )
}

async function loginAndNavigate(page: Page): Promise<void> {
  await mockLoginSuccess(page)
  await mockDependencies(page)

  await page.getByLabel('E-mail', { exact: true }).fill(DEFAULT_USER.email)
  await page.getByLabel('Senha', { exact: true }).fill('Senha@123')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Acesso liberado' })).toBeVisible()

  await goToRoute(page, '/prazos/novo')
  await expect(page.getByRole('heading', { name: 'Novo prazo' })).toBeVisible()
}

test.describe('CadastroPrazo', () => {
  test('exibe erros de validação ao submeter formulário vazio', async ({ page }) => {
    await loginAndNavigate(page)

    await page.getByRole('button', { name: 'Cadastrar prazo' }).click()

    await expect(page.getByText('Informe o título do prazo.')).toBeVisible()
    await expect(page.getByText('Informe a data de vencimento.')).toBeVisible()
    await expect(page.getByText('Selecione o tipo de prazo.')).toBeVisible()
  })

  test('vínculo padrão é Nenhum — não exige processo nem cliente', async ({ page }) => {
    await loginAndNavigate(page)

    // "Nenhum" deve estar selecionado (sem campo extra visível)
    await expect(page.getByRole('button', { name: 'Nenhum' })).toHaveClass(/selected/)
    await expect(page.getByLabel('Processo')).toHaveCount(0)
    await expect(page.getByLabel('Cliente')).toHaveCount(0)
  })

  test('ao selecionar Processo, exige processo e exibe select de processos', async ({ page }) => {
    await loginAndNavigate(page)

    await page.getByRole('button', { name: 'Processo' }).click()
    await expect(page.getByLabel('Processo')).toBeVisible()

    await page.getByRole('button', { name: 'Cadastrar prazo' }).click()
    await expect(page.getByText('Selecione o processo.')).toBeVisible()
  })

  test('ao selecionar Cliente, exige cliente e exibe select de clientes', async ({ page }) => {
    await loginAndNavigate(page)

    await page.getByRole('button', { name: 'Cliente' }).click()
    await expect(page.getByLabel('Cliente')).toBeVisible()

    await page.getByRole('button', { name: 'Cadastrar prazo' }).click()
    await expect(page.getByText('Selecione o cliente.')).toBeVisible()
  })

  test('troca de vínculo limpa seleção anterior', async ({ page }) => {
    await loginAndNavigate(page)

    await page.getByRole('button', { name: 'Processo' }).click()
    await page.getByLabel('Processo').click()
    await page.getByRole('option', { name: new RegExp(MOCK_PROCESS.cnj) }).click()

    // troca para Cliente — select de processo some
    await page.getByRole('button', { name: 'Cliente' }).click()
    await expect(page.getByLabel('Processo')).toHaveCount(0)
    await expect(page.getByLabel('Cliente')).toBeVisible()
  })

  test('cadastra prazo sem vínculo com sucesso', async ({ page }) => {
    await loginAndNavigate(page)

    await page.route('**/api/deadline', (r) => fulfillJson(r, 201, { id: 'deadline-e2e-1' }))

    await page.getByLabel('Título').fill('Prazo fatal de contestação')
    await page.getByRole('button', { name: 'Fatal' }).click()
    await page.getByLabel('Data de vencimento').fill('2027-06-30')
    await page.getByRole('button', { name: 'Cadastrar prazo' }).click()

    await expect(page.getByRole('alert').filter({ hasText: 'Prazo cadastrado com sucesso' })).toBeVisible()
  })

  test('cadastra prazo vinculado a processo com sucesso', async ({ page }) => {
    await loginAndNavigate(page)

    let capturedBody: Record<string, unknown> = {}
    await page.route('**/api/deadline', async (r) => {
      capturedBody = JSON.parse(r.request().postData() ?? '{}')
      await fulfillJson(r, 201, { id: 'deadline-e2e-2' })
    })

    await page.getByLabel('Título').fill('Audiência')
    await page.getByRole('button', { name: 'Audiência' }).click()
    await page.getByRole('button', { name: 'Processo' }).click()
    await page.getByLabel('Processo').click()
    await page.getByRole('option', { name: new RegExp(MOCK_PROCESS.cnj) }).click()
    await page.getByLabel('Data de vencimento').fill('2027-07-15')
    await page.getByRole('button', { name: 'Cadastrar prazo' }).click()

    await expect(page.getByRole('alert').filter({ hasText: 'Prazo cadastrado com sucesso' })).toBeVisible()
    expect(capturedBody.processId).toBe(MOCK_PROCESS.id)
    expect(capturedBody.clientId).toBeNull()
    expect(capturedBody.officeId).toBe(DEFAULT_USER.officeId)
  })

  test('cadastra prazo vinculado a cliente com sucesso', async ({ page }) => {
    await loginAndNavigate(page)

    let capturedBody: Record<string, unknown> = {}
    await page.route('**/api/deadline', async (r) => {
      capturedBody = JSON.parse(r.request().postData() ?? '{}')
      await fulfillJson(r, 201, { id: 'deadline-e2e-3' })
    })

    await page.getByLabel('Título').fill('Diligência cartório')
    await page.getByRole('button', { name: 'Diligência' }).click()
    await page.getByRole('button', { name: 'Cliente' }).click()
    await page.getByLabel('Cliente').click()
    await page.getByRole('option', { name: MOCK_CLIENT.name }).click()
    await page.getByLabel('Data de vencimento').fill('2027-08-01')
    await page.getByRole('button', { name: 'Cadastrar prazo' }).click()

    await expect(page.getByRole('alert').filter({ hasText: 'Prazo cadastrado com sucesso' })).toBeVisible()
    expect(capturedBody.clientId).toBe(MOCK_CLIENT.id)
    expect(capturedBody.processId).toBeNull()
  })
})
