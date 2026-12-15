import { Button } from "../../packages/react/src/components/Button";
import { Header } from "../../packages/react/src/components/Header";
import { View } from "../../packages/react/src/components/View";
import { TextField } from "../../packages/react/src/components/TextField";
import { ButtonGroup } from "../../packages/react/src/components/ButtonGroup";
import { CheckBox } from "../../packages/react/src/components/CheckBox";
import { Radio } from "../../packages/react/src/components/Radio";
import { useRef, useState } from "react";
import { Space } from "../../packages/react/src/components/Space";
import { useTheme } from "../../packages/react/src/styles/ThemeProvider";
import { Card } from "../../packages/react/src/components/Card";
import { Divider } from "../../packages/react/src/components/Divider";
import { Dialogs } from "../../packages/react/src/components/Dialogs";
import { DatePicker } from "../../packages/react/src/components/DatePicker";
import { TimePicker } from "../../packages/react/src/components/TimePicker";
import { Switch } from "../../packages/react/src/components/Switch";
import { SideMenu } from "../../packages/react/src/components/SideMenu";
import { Accordion } from "../../packages/react/src/components/Accordion";
import { Text } from "../../packages/react/src/components/Text";
import { HomeIcon } from "../../packages/react/src/components/icons/HomeIcon";
import { SearchIcon } from "../../packages/react/src/components/icons/SearchIcon";
import { NotificationsIcon } from "../../packages/react/src/components/icons";
import { SettingsIcon } from "../../packages/react/src/components/icons/SettingsIcon";
import { LogoutIcon } from "../../packages/react/src/components/icons/LogoutIcon";
import { ProfileIcon } from "../../packages/react/src/components/icons/ProfileIcon";
import { MessagesIcon } from "../../packages/react/src/components/icons/MessagesIcon";
import { Form } from "../../packages/react/src/components/Form";
import type { FormRef } from "../../packages/react/src/components/Form";
import { ScrollHintIndicator } from "../../packages/react/src/components/ScrollHintIndicator";

function App() {
  const [aceiteTermos, setAceiteTermos] = useState<boolean>(false);
  const [newsletter, setNewsletter] = useState<boolean>(true);
  const [indeterminado, setIndeterminado] = useState<boolean>(true);
  const [radioPlano, setRadioPlano] = useState("mensal");
  const [open, setOpen] = useState(false);
  const [openButtons, setOpenButtons] = useState(false);
  const [openButtonsRow, setOpenButtonsRow] = useState(false);
  const [openButtonsAdjacent, setOpenButtonsAdjacent] = useState(false);
  const [dataEscolhida, setDataEscolhida] = useState<Date | undefined>(
    undefined,
  );
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [openDatePicker2, setOpenDatePicker2] = useState(false);
  const [horaEscolhida, setHoraEscolhida] = useState<string | undefined>(
    undefined,
  );
  const [openTimePicker, setOpenTimePicker] = useState(false);
  const [wifiLigado, setWifiLigado] = useState(true);
  const [notificacoesLigadas, setNotificacoesLigadas] = useState(false);
  const [modoAviao, setModoAviao] = useState(false);
  const [periodo, setPeriodo] = useState("semana");
  const [visualizacao, setVisualizacao] = useState("lista");
  const [tema, setTema] = useState("cakes");
  const [sideMenuAtivo, setSideMenuAtivo] = useState("dashboard");
  const [sideMenuColapsado, setSideMenuColapsado] = useState(false);
  const [accordionAbertos, setAccordionAbertos] = useState<string[]>(["acme"]);
  const [fruta, setFruta] = useState("");

  // ref imperativa do Form: reset/submit programáticos.
  const formRef = useRef<FormRef>(null);
  // useTheme() dá acesso ao tema atual e à função para trocá-lo em runtime.
  const { setTheme, themeName } = useTheme();
  // MODO DE USAR: theme.name === darkTheme.name ? "filled" : "outlined",

  return (
    <View direction="column" flex={1} gap={24} paddingHorizontal={24} paddingVertical={16}>
      {/* ===== View (unificado, modelo React Native) ===== */}
      <h3>View — direction="row" (flex divide a LARGURA)</h3>
      <View direction="row">
        <View flex={1} color="outline">
          flex 1
        </View>
        <View flex={1} color="primary">
          flex 1
        </View>
        <View flex={0.2} color="error">
          flex 0.2
        </View>
      </View>

      <h3>View — direction="column" (flex divide a ALTURA)</h3>
      {/* 100dvh = altura da viewport (responsivo). Em app real, o "pai" é a tela (flex: 1). */}
      <View direction="column" dimension={{ height: "100%" }}>
        <View flex={1} color="error">
          flex 1
        </View>
        <View flex={1} color="on-primary-container">
          flex 1
        </View>
        <View flex={0.2} color="primary">
          flex 0.2
        </View>
      </View>

      <View gap={16} paddingVertical={16}>
        <ScrollHintIndicator />
      </View>

      <Header
        title="Uni UI"
        links={[
          { label: "Início", href: "/" },
          { label: "Componentes", href: "/componentes" },
          { label: "Documentação", href: "/docs" },
          { label: "Sobre", href: "/sobre" },
        ]}
        actions={<Button label="Entrar" />}
      >
        {/* Conteúdo extra do drawer mobile (aparece abaixo de "Sobre") */}
        <SideMenu
          value={sideMenuAtivo}
          onChange={setSideMenuAtivo}
          appearance={{ collapsed: false }}
          responsive={false}
          items={[
            { id: "dashboard", label: "Dashboard" },
            {
              id: "financeiro",
              label: "Financeiro",
              icon: <SettingsIcon />,
              children: [
                { id: "receita", label: "Receita" },
                { id: "despesa", label: "Despesa" },
              ],
            },
            {
              id: "notificacoes",
              label: "Notificações",
              badge: 3,
              icon: <NotificationsIcon />,
            },
            { id: "perfil", label: "Perfil", icon: <ProfileIcon /> },
          ]}
        />
      </Header>

      {/* >> BUTTON <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<< */}

      {/* Altura auto: com `wrap`, a seção cresce conforme as linhas de botões.
          `direction="row" wrap` alinha os botões à esquerda e quebra linha. */}
      <View gap={16} paddingVertical={16}>
        <View direction="row" wrap gap={16} paddingVertical={16}>
          <Button
            variant="outlined"
            label="Sombra bottom-8"
            padding="extra_small"
            // text={{ color: "disabled" }}
            // border={{ style: "solid", width: 4, color: "notFocus" }}
            // dimension={{ width: 200 }}
            // shadow={{ theme: "md" }}
            // shadow={{
            //   position: { vertical: 4, horizontal: 4 },
            //   blur: 8,
            //   opacity: 0.4,
            // }}
          />
          <Button label="Excluir" variant="filled" />
          <Button label="Salvar" variant="tonal" dimension={{ width: 400 }} />
          <Button label="Text" variant="text" dimension={{ width: 400 }} />
          <Button
            label="elevated"
            variant="elevated"
            dimension={{ width: 400 }}
          />
          <Button
            label="Com icones"
            leftIcon={<span>★</span>}
            rightIcon={<span>→</span>}
          />
          <Button label="Carregando" loading />
          <Button label="Secondary" color="secondary" />
          <Button label="Tertiary" color="tertiary" variant="tonal" />
          <Button label="Error" color="error" />
          <Button label="Error container" color="error" variant="tonal" />
        </View>
      </View>

      {/* >> CARD <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<< */}

      {/* Seção do Card empilhada (column) no fluxo da raíz — sem `row`/`flex`
          envolta, ela ocupa sua própria linha logo abaixo da seção de Botão. */}
      <View gap={16} paddingVertical={16}>
        <View direction="column" gap={8} color="error" paddingVertical={10}>
            <h3>Card — Material 3</h3>
            <Card
              variant="filled"
              title="TESTEEE"
              onClick={() => console.log("Card clicado!")}
            >
              Card elevado com sombra, ideal para destacar conteúdo.
            </Card>

            <Card title="Normal">Card Normal de boas.</Card>

            <Card variant="tonal" title="Tonal">
              Card tonal.
            </Card>

            <Card variant="outlined" title="Outlined">
              Card outlined.
            </Card>

            <Card variant="elevated" title="Elevated">
              Card elevado.
            </Card>

            <Card variant="filled" disabled title="Disabled">
              Card desabilitado.
            </Card>
        </View>
      </View>

      {/* >> INNPUT <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<< */}

      <View flex={1} gap={16} position={{ vertical: "center" }} paddingVertical={16}>
        <TextField
          // text={{ color: "primary" }}
          label="filled tonal"
          type="email"
          variant="filled"
          // icons={
          //   {
          //     // left: <SearchIcon size={20} />,
          //   }
          // }
          feedback={{
            helper: "Supporting text",
            error: "E-mail inválido",
          }}
          placeholder="Label text"
        />

        <TextField
          label="filled primary"
          type="email"
          variant="outlined"
          feedback={{
            helper: "Supporting text",
            error: "E-mail inválido",
          }}
          placeholder="Label text"
        />

        <TextField
          // text={{ color: "primary" }}
          label="Label text"
          type="email"
          variant="outlined"
          leftIcon={<SearchIcon size={20} />}
          feedback={{
            helper: "Supporting text",
            error: "E-mail inválido",
          }}
          placeholder="Label text"
        />

        <TextField
          label="Fruta"
          options={[
            { value: "banana", label: "Banana" },
            { value: "maca", label: "Maçã" },
            { value: "uva", label: "Uva" },
          ]}
          value={fruta}
          onChange={setFruta}
          placeholder="Escolha uma fruta"
          shadow={{ spread: 6 }}
        />
        <TextField
          label="Fruta"
          options={[
            { value: "banana", label: "Banana" },
            { value: "maca", label: "Maçã" },
            { value: "uva", label: "Uva" },
          ]}
          value={fruta}
          onChange={setFruta}
          placeholder="Escolha uma fruta"
          shadow={{ spread: 6 }}
          variant="outlined"
        />
        {/* Menu abrindo para cima */}
        <TextField
          label="Fruta (menu top)"
          options={[
            { value: "banana", label: "Banana" },
            { value: "maca", label: "Maçã" },
            { value: "uva", label: "Uva" },
          ]}
          value={fruta}
          onChange={setFruta}
          placeholder="Escolha uma fruta"
          menuPosition="top"
        />
        {/* Menu abrindo para a direita */}
        <TextField
          label="Fruta (menu right)"
          options={[
            { value: "banana", label: "Banana" },
            { value: "maca", label: "Maçã" },
            { value: "uva", label: "Uva" },
          ]}
          value={fruta}
          onChange={setFruta}
          placeholder="Escolha uma fruta"
          menuPosition="right"
        />
        {/* Lista com mais de 3 itens: o menu para de crescer (altura
            máxima de 3 itens + metade do 4º) e rola internamente */}
        <TextField
          label="Fruta (lista com rolagem)"
          options={[
            { value: "banana", label: "Banana" },
            { value: "maca", label: "Maçã" },
            { value: "uva", label: "Uva" },
            { value: "morango", label: "Morango" },
            { value: "abacaxi", label: "Abacaxi" },
            { value: "manga", label: "Manga" },
            { value: "goiaba", label: "Goiaba" },
          ]}
          value={fruta}
          onChange={setFruta}
          placeholder="Escolha uma fruta"
        />
      </View>

      <View gap={8} paddingVertical={16}>
        <p>FORMULARIO</p>
      </View>

      <View gap={16} paddingVertical={16}>
        <Form
          ref={formRef}
          defaultValues={{ email: "", senha: "", confirmacao: "" }}
          // Validação ENTRE campos (caso clássico: confirmação de senha).
          validate={(v) =>
            v.senha !== v.confirmacao
              ? { confirmacao: "As senhas não conferem" }
              : {}
          }
          onChange={(values) => console.log("Valores:", values)}
          gap={20}
        >
          <TextField
            name="email"
            label={"E-mail"}
            type="email"
            required
            feedback={{ helper: "Seu e-mail", error: "Error Email" }}
          />
          <TextField
            name="senha"
            label={"Senha"}
            type="password"
            required
            // Validador POR campo: mensagem quando inválido, undefined quando ok.
            validate={(v) =>
              v.length > 0 && v.length < 6 ? "Mínimo 6 caracteres" : undefined
            }
            feedback={{ helper: "Sua senha", error: "Error password" }}
          />
          <TextField
            name="confirmacao"
            label={"Confirmar senha"}
            type="password"
            required
          />
          {/* `type="submit"` amarra à validade: desabilita até os campos
              `required` passarem. Botões de ação comum não são afetados. */}
          <View direction="row" gap={8}>
            <Button label="Entrar" type="submit" />
            <Button label="Limpar" variant="text" onClick={() => formRef.current?.reset()} />
          </View>
        </Form>
      </View>
      {/* >> LOADING <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<< */}
      {/* <Loading /> */}
      {/* <Loading type="dots" size="large" color="success" label="Carregando..." /> */}
      {/* <Loading type="spinner" size="large" solid /> */}
      {/* <Loading type="spinner" size="large" solid={{ color: "#1e293b" }} /> */}
      {/* <Loading
        type="spinner"
        size="large"
        overlay={{ color: "#0ea5e9", opacity: 0.5 }}
        label="Carregando..."
      /> */}
      {/* <Loading type="spinner" size="large" solid={{ color: "#1e293b" }} /> */}

      <View
        direction="row"
        position={{ vertical: "center" }}
        gap={8}
        paddingHorizontal={24}
        paddingVertical={12}
      >
        <span style={{ marginRight: 8 }}>
          Tema atual: <strong>{themeName}</strong>
        </span>
        <Button label="Claro" onClick={() => setTheme("light")} />
        <Button label="Escuro" onClick={() => setTheme("dark")} />
        {/* <Button
          label="Ocean (custom)"
          appearance={{
            size: "small",
            // variant: theme.name === oceanTheme.name ? "filled" : "outlined",
            background: "secondary",
          }}
          onClick={() => setTheme(oceanTheme)}
        /> */}
      </View>
      <Divider />

      <View direction="column">
        <View
          flex={1}
          position={{ horizontal: "left", vertical: "center" }}
          gap={26}
          paddingVertical={16}
        >
          <p>testeeee123</p>

          {/* <Card appearance={{ variant: "filled" }} title="Filled">
                Card preenchido com fundo colorido.
              </Card>
              <Card appearance={{ variant: "outlined" }} title="Outlined">
                Card com borda, sem sombra.
              </Card>
              <Card
                appearance={{
                  variant: "elevated",
                  color: "success",
                  size: "large",
                }}
                title="Interativo"
                onClick={() => console.log("Card clicado!")}
              >
                Clique em mim para ver o estado interativo.
              </Card> */}

          {/* <Space height={16} color='orange'/>        // 16px de altura */}
          {/* <Space width="1" />          // flexível, cresce no eixo principal */}
          <Space flex={0.2} color="orange" />

          <View direction="column" gap={8} paddingVertical={16}>
            <h3>ButtonGroup — Segmented (Material 3)</h3>
            <ButtonGroup
              options={[
                { value: "dia", label: "Dia" },
                { value: "semana", label: "Semana" },
                { value: "mes", label: "Mês" },
              ]}
              value={periodo}
              onChange={setPeriodo}
              dimension={{ width: 600 }}
              // variant="segmented-primary-container"
              variant="outlined"
            />
            <p>Selecionado: {periodo}</p>
          </View>

          <View direction="column" gap={8} paddingVertical={16}>
            <h3>ButtonGroup — Tonal (fundo secundário)</h3>
            <ButtonGroup
              options={[
                { value: "grid", label: "Grade" },
                { value: "lista", label: "Lista" },
              ]}
              value={visualizacao}
              onChange={setVisualizacao}
              variant="segmented"
            />
          </View>

          <View direction="column" gap={8} paddingVertical={16}>
            <h3>ButtonGroup — Outlined (underline)</h3>
            <ButtonGroup
              options={[
                { value: "cakes", label: "Cakes" },
                { value: "party", label: "Party" },
                { value: "park", label: "Park" },
              ]}
              value={tema}
              onChange={setTema}
              variant="outlined"
              dimension={{ width: 400 }}
              // appearance={{ background: "secondary" }}
            />
            <p>Selecionado: {tema}</p>
          </View>

          <View direction="column" gap={12} paddingVertical={16}>
            <h3>CheckBox — Interativo</h3>
            <CheckBox
              label="Aceito os termos"
              checked={aceiteTermos}
              onChange={(checked) => setAceiteTermos(checked)}
              // border={{ color: "primary", style: "solid", width: 2 }}
            />

            <CheckBox
              label="Receber newsletter"
              checked={newsletter}
              onChange={(checked) => setNewsletter(checked)}
            />

            <CheckBox
              label="Indeterminado (clique para alternar)"
              indeterminate={indeterminado}
              checked={indeterminado}
              onChange={() => setIndeterminado(!indeterminado)}
            />
          </View>

          <View direction="column" gap={12} paddingVertical={16}>
            <h3>Radio — Interativo (seleção única)</h3>
            <Radio
              label="Plano Mensal"
              value="mensal"
              checked={radioPlano === "mensal"}
              onChange={() => setRadioPlano("mensal")}
            />
            <Radio
              label="Plano Anual"
              value="anual"
              checked={radioPlano === "anual"}
              onChange={() => setRadioPlano("anual")}
            />
            <Radio
              label="Plano Vitalício"
              value="vitalicio"
              checked={radioPlano === "vitalicio"}
              onChange={() => setRadioPlano("vitalicio")}
            />
            <Radio label="Opção desabilitada" value="bloqueado" disabled />
            <p>Selecionado: {radioPlano}</p>
          </View>

          <View direction="column" gap={12} paddingVertical={16}>
            <h3>Switch — Material 3</h3>
            <Switch
              label="Wi-Fi"
              checked={wifiLigado}
              onChange={(v) => setWifiLigado(v)}
            />
            <Switch
              label="Notificações"
              appearance={{ background: "secondary" }}
              checked={notificacoesLigadas}
              onChange={(v) => setNotificacoesLigadas(v)}
            />
            <Switch
              label="Modo avião"
              checked={modoAviao}
              onChange={(v) => setModoAviao(v)}
            />
            <Switch label="Desabilitado (on)" checked disabled />
            <Switch label="Desabilitado (off)" disabled />
            {/* <Switch label="Wi-Fi" checked={on} onChange={setOn} /> */}
            {/* <Switch
              label="Notificações"
              appearance={{ background: "secondary" }}
              checked={on}
              onChange={setOn}
            />
            <Switch
              label="Modo avião"
              appearance={{ background: "warning" }}
              checked={on}
              onChange={setOn}
            /> */}
            <Switch label="Desabilitado" checked disabled />
          </View>

          <View flex={1} gap={16} position={{ vertical: "top" }} paddingVertical={16}>
            <Button label="Um" />
            <Button label="Dois" />
          </View>

          {/* <View flex={1} gap={16} position={{ vertical: "center" }}>
            <TextField />
            <TextField />
          </View> */}
        </View>

        <Space size={{ height: 16 }} />

        <View direction="column" gap={12} paddingVertical={16}>
          <Divider />
          <Divider orientation="vertical" />
          <Divider width="inset" color="primary" />
          <Divider thickness={4} />

          <h3>Dialogs — Material 3</h3>
          <Button label="Abrir diálogo" onClick={() => setOpen(true)} />

          <Dialogs
            open={open}
            onClose={() => setOpen(false)}
            title="Excluir item?"
            // shadow={{ theme: "none" }}
          >
            Esta ação não pode ser desfeita.
          </Dialogs>
          {/* Botões customizados: onClick do botão roda e depois fecha */}
          <Button
            label="Abrir com botões"
            onClick={() => setOpenButtons(true)}
          />
          <Dialogs
            open={openButtons}
            onClose={() => setOpenButtons(false)}
            title="Descartar alterações?"
            variant="basic"
            size="small"
            buttons={{
              left: {
                isShow: true,
                label: "Manter",
                variant: "text",
                onClick: () => console.log("manter clicado"),
              },
              right: {
                isShow: true,
                label: "Descartar",
                variant: "filled",
                color: "error",
              },
            }}
          >
            Você perde tudo que não foi salvo.
          </Dialogs>
          {/* Mesmos botões, porém lado a lado (buttonsActionsDirection="row") */}
          <Button
            label="Abrir com botões lado a lado"
            onClick={() => setOpenButtonsRow(true)}
          />
          <Dialogs
            open={openButtonsRow}
            onClose={() => setOpenButtonsRow(false)}
            title="Descartar alterações?"
            variant="basic"
            size="small"
            buttonsActionsDirection="row"
            buttons={{
              left: {
                isShow: true,
                label: "Manter",
                variant: "text",
                onClick: () => console.log("manter clicado"),
              },
              right: {
                isShow: true,
                label: "Descartar",
                variant: "filled",
                color: "error",
              },
            }}
          >
            Você perde tudo que não foi salvo.
          </Dialogs>
          {/* Lado a lado juntos, na ponta final (buttonsActionsPosition="end") */}
          <Button
            label="Abrir com botões juntos"
            onClick={() => setOpenButtonsAdjacent(true)}
          />
          <Dialogs
            open={openButtonsAdjacent}
            onClose={() => setOpenButtonsAdjacent(false)}
            title="Descartar alterações?"
            variant="basic"
            size="small"
            buttonsActionsDirection="row"
            buttonsActionsPosition="end"
            buttons={{
              left: {
                isShow: true,
                label: "Manter",
                variant: "text",
                onClick: () => console.log("manter clicado"),
              },
              right: {
                isShow: true,
                label: "Descartar",
                variant: "filled",
                color: "error",
              },
            }}
          >
            Você perde tudo que não foi salvo.
          </Dialogs>
        </View>

        <View direction="column" gap={16} paddingVertical={16}>
          <h3>DatePicker — Material 3</h3>
        </View>
        <View direction="column" gap={16} paddingVertical={16}>
          <View
            flex={0.3}
            // position={{ horizontal: "left" }}
            // gap={16}
            color="error"
          >
            <p>testeee22</p>
            {/* <Button
              label="Escolher data"
              onClick={() => setOpenDatePicker(true)}
            />
            <span>
              Data selecionada:{" "}
              {dataEscolhida ? dataEscolhida.toLocaleDateString("pt-BR") : "—"}
            </span> */}
          </View>
        </View>
        <View flex={1} gap={16} paddingVertical={16}>
          <DatePicker
            value={dataEscolhida}
            onChange={(d) => setDataEscolhida(d)}
            open={openDatePicker}
            onClose={() => setOpenDatePicker(false)}
            label="Escolha uma data"
          />
          <View gap={16} paddingVertical={8}>
            <Button
              label="Escolher data (secundária)"
              onClick={() => setOpenDatePicker(true)}
            />
          </View>
          <DatePicker
            value={dataEscolhida}
            onChange={(d) => setDataEscolhida(d)}
            label="Data (docked)"
          />
          <Button
            label="Escolher data (com min/max)"
            onClick={() => setOpenDatePicker2(true)}
          />
          <DatePicker
            value={dataEscolhida}
            onChange={setDataEscolhida}
            open={openDatePicker2}
            onClose={() => setOpenDatePicker2(false)}
            label="Escolha uma data (com min/max)"
            min={new Date(2024, 0, 1)}
            max={new Date(2030, 11, 31)}
          />
          {/* ===== TimePicker — Material 3 ===== */}
          <h3>TimePicker — Material 3</h3>
          <View gap={16} paddingVertical={8}>
            <View gap={16} paddingVertical={8}>
              <Button
                label="Escolher hora"
                onClick={() => setOpenTimePicker(true)}
              />
              <span>Hora selecionada: {horaEscolhida ?? "—"}</span>
            </View>
            <TimePicker
              value={horaEscolhida}
              onChange={(v) => setHoraEscolhida(v)}
              open={openTimePicker}
              onClose={() => setOpenTimePicker(false)}
              label="Escolha um horário"
            />
            <View gap={16} paddingVertical={8}>
              <Button
                label="Escolher hora (secundária)"
                onClick={() => setOpenTimePicker(true)}
              />
            </View>
            <TimePicker
              value={horaEscolhida}
              onChange={(v) => setHoraEscolhida(v)}
              label="Hora (docked)"
            />
            <TimePicker
              value={horaEscolhida}
              onChange={(v) => setHoraEscolhida(v)}
              open={openTimePicker}
              onClose={() => setOpenTimePicker(false)}
              label="Escolha um horário (24h)"
              // hourFormat="12"
            />
            {/* // Modal (padrão)
            <TimePicker
              value={hora}
              onChange={(v) => setHora(v)}
              open={isOpen}
              onClose={() => setIsOpen(false)}
              label="Escolha um horário"
            />
            // Docked (inline, sem portal)
            <TimePicker
              value={hora}
              onChange={(v) => setHora(v)}
              appearance={{ variant: "docked", color: "secondary" }}
              label="Hora"
            />
            // 24 horas
            <TimePicker
              value={hora}
              onChange={(v) => setHora(v)}
              hourFormat="24"
              label="Hora (24h)"
            />
            // Desabilitado
            <TimePicker value="14:30" disabled label="Hora" /> */}
          </View>

          {/* ===== SideMenu — menu lateral ===== */}
          <View direction="column" gap={16} paddingVertical={16}>
            <h2>SideMenu — menu lateral</h2>
            <p>
              Menu lateral com itens de ícone, texto ou ambos. Suporta submenus
              (accordion), badge, colapso manual ou responsivo e posição à
              esquerda ou à direita.
            </p>

            <View
              direction="row"
              position={{ vertical: "center" }}
              gap={16}
              wrap
              paddingVertical={8}
            >
              <Button
                label={sideMenuColapsado ? "Expandir" : "Colapsar"}
                onClick={() => setSideMenuColapsado((v) => !v)}
              />
              <span style={{ color: "var(--md-sys-color-on-surface-variant)" }}>
                Item ativo: <strong>{sideMenuAtivo}</strong>
              </span>
            </View>

            <View direction="row" position={{ vertical: "top" }} gap={24} wrap>
              {/* Lado esquerdo (padrão) — responsivo automático (≤1024px) */}
              <SideMenu
                value={sideMenuAtivo}
                submenuMode="flyout"
                onChange={setSideMenuAtivo}
                appearance={{ collapsed: sideMenuColapsado }}
                header={
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      background: "var(--md-sys-color-primary)",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 600,
                      fontSize: "0.875rem",
                      flexShrink: 0,
                    }}
                  >
                    CL
                  </div>
                }
                footer={
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      width: "100%",
                    }}
                  >
                    <LogoutIcon />
                    <span style={{ flex: 1 }}>Sair</span>
                  </div>
                }
                items={[
                  {
                    id: "busca",
                    label: "Busca",
                    icon: <SearchIcon />,
                  },
                  {
                    id: "dashboard",
                    label: "Dashboard",
                    icon: <HomeIcon />,
                  },
                  {
                    id: "financeiro",
                    label: "Financeiro",
                    icon: <SettingsIcon />,
                    children: [
                      { id: "receita", label: "Receita" },
                      { id: "despesa", label: "Despesa" },
                      { id: "carteira", label: "Carteira" },
                    ],
                  },
                  {
                    id: "notificacoes",
                    label: "Notificações",
                    badge: 3,
                    icon: <NotificationsIcon />,
                  },
                  {
                    id: "perfil",
                    label: "Perfil",
                    icon: <ProfileIcon />,
                  },
                  {
                    id: "mensagens",
                    label: "Mensagens",
                    icon: <MessagesIcon />,
                  },
                  {
                    id: "config",
                    label: "Ajustes",
                    disabled: true,
                    icon: <SettingsIcon />,
                  },
                ]}
              />

              <View flex={1} dimension={{ minWidth: 200 }} gap={8}>
                <h3>Como usar</h3>
                <p>
                  Use <code>appearance.collapsed</code> para forçar o estado
                  colapsado (apenas ícones). Com <code>responsive</code>{" "}
                  (padrão), o menu colapsa automaticamente em telas menores que
                  1024px. Itens com <code>children</code> viram um accordion —
                  clique para expandir.
                </p>
                <p>
                  Com <code>submenuMode="flyout"</code>, o submenu abre como um
                  popover lateral: para a direita se o menu estiver à esquerda,
                  e para a esquerda se estiver à direita.
                </p>
              </View>
            </View>
          </View>

          {/* ===== Accordion — lista expansível ===== */}
          <View direction="column" gap={16} paddingVertical={16}>
            <h2>Accordion — lista expansível</h2>
            <p>
              Lista de botões que expandem/recolhem o conteúdo ao clicar.
              Padrão: vários itens podem estar abertos ao mesmo tempo (
              <code>appearance.multiple</code>).
            </p>

            <View
              direction="row"
              position={{ vertical: "center" }}
              gap={16}
              wrap
              paddingVertical={8}
            >
              <span style={{ color: "var(--md-sys-color-on-surface-variant)" }}>
                Abertos:{" "}
                <strong>
                  {accordionAbertos.length
                    ? accordionAbertos.join(", ")
                    : "nenhum"}
                </strong>
              </span>
            </View>

            <View direction="row" position={{ vertical: "top" }} gap={24} wrap>
              {/* Múltiplos itens abertos (padrão) — controlado */}
              <View flex={1} dimension={{ minWidth: 280, maxWidth: 480 }} gap={8}>
                <h3>Múltiplos (padrão)</h3>
                <Accordion
                  allowMultiple
                  expanded={accordionAbertos}
                  onExpand={setAccordionAbertos}
                  items={[
                    {
                      id: "aprender",
                      title: "Como aprender UI/UX?",
                      content:
                        "Comece estudando os fundamentos de design: hierarquia visual, tipografia, cor e espaçamento. Depois pratique analisando interfaces reais e refazendo telas de apps que você admira.",
                    },
                    {
                      id: "acme",
                      title: "O que é a Acme?",
                      content:
                        "A Acme é uma plataforma que ajuda qualquer pessoa a aprender UX e design, com cursos práticos e projetos guiados.",
                    },
                    {
                      id: "gratis",
                      title: "É grátis?",
                      content:
                        "Sim, o plano básico é gratuito. Planos pagos desbloqueiam projetos avançados e mentoria.",
                    },
                  ]}
                />
              </View>

              {/* Um de cada vez — não controlado */}
              <View flex={1} dimension={{ minWidth: 280, maxWidth: 480 }} gap={8}>
                <h3>Um de cada vez</h3>
                <Accordion
                  items={[
                    {
                      id: "entrega",
                      title: "Qual o prazo de entrega?",
                      content:
                        "Os projetos são entregues em até 5 dias úteis após a aprovação do escopo.",
                    },
                    {
                      id: "pagamento",
                      title: "Quais formas de pagamento?",
                      content:
                        "Aceitamos cartão de crédito, Pix e boleto bancário.",
                    },
                    {
                      id: "suporte",
                      title: "Como funciona o suporte?",
                      content:
                        "Nosso suporte responde em até 24h pelo e-mail ou chat, de segunda a sexta.",
                    },
                  ]}
                />
              </View>

              {/* Layout card — itens separados como cards */}
              <View flex={1} dimension={{ minWidth: 280, maxWidth: 480 }} gap={8}>
                <h3>Layout card</h3>
                <Accordion
                  variant="card"
                  items={[
                    {
                      id: "h1",
                      title: "Heading 1",
                      content:
                        "Lorem ipsum dolor sit amet consectetur adipisicing elit. Voluptatum non, sunt accusamus voluptatem vero nobis ea odit esse. Corrupti nulla praesentium dolore consequuntur architecto eius!",
                    },
                    {
                      id: "h2",
                      title: "Heading 2",
                      content:
                        "Conteúdo do segundo item. Use este layout para FAQs e seções de conteúdo independentes.",
                    },
                    {
                      id: "h3",
                      title: "Heading 3",
                      content:
                        "Conteúdo do terceiro item. Cada item é um card elevado com chevron.",
                    },
                    {
                      id: "h4",
                      title: "Heading 4",
                      content:
                        "Conteúdo do quarto item. Clique para expandir e recolher.",
                    },
                  ]}
                />
              </View>
            </View>
          </View>
          <View direction="row" gap={12} paddingVertical={16}>
            <Button label="elevated" />
          </View>
          <View direction="column" gap={12} paddingVertical={16}>
            <Button label="elevated" />

            <Space color="red" size={{ height: 56 }} />
            <Button label="Commun botton" />
            <Button label="tonal" />
            <Button
              label="outlined"

              // border={{ color: "secondary" }}
            />
            <Button label="text" />
          </View>
          {/* ===== Text — texto ===== */}
          <View direction="column" gap={16} paddingVertical={16}>
            <h2>Text — texto</h2>
            <p>
              Componente de texto com variantes de tamanho, cor e alinhamento.
              Use <code>appearance.variant</code>, <code>appearance.color</code>{" "}
              e <code>appearance.align</code>.
            </p>

            <View direction="row" position={{ vertical: "top" }} gap={24} wrap>
              {/* Variantes de tamanho */}
              <View flex={1} dimension={{ minWidth: 280, maxWidth: 480 }} gap={8}>
                <h3>Variantes</h3>
                <Text appearance={{ variant: "h1" }} gutterBottom>
                  Heading 1
                </Text>
                <Text appearance={{ variant: "h2" }} gutterBottom>
                  Heading 2
                </Text>
                <Text appearance={{ variant: "h3" }} gutterBottom>
                  Heading 3
                </Text>
                <Text appearance={{ variant: "h4" }} gutterBottom>
                  Heading 4
                </Text>
                <Text appearance={{ variant: "h5" }} gutterBottom>
                  Heading 5
                </Text>
                <Text appearance={{ variant: "h6" }} gutterBottom>
                  Heading 6
                </Text>
                <Text appearance={{ variant: "subtitle1" }} gutterBottom>
                  Subtitle 1
                </Text>
                <Text appearance={{ variant: "subtitle2" }} gutterBottom>
                  Subtitle 2
                </Text>
                <Text appearance={{ variant: "body1" }} gutterBottom>
                  Body 1 — texto padrão de parágrafos.
                </Text>
                <Text appearance={{ variant: "body2" }} gutterBottom>
                  Body 2 — texto secundário, um pouco menor.
                </Text>
                <Text appearance={{ variant: "caption" }} gutterBottom>
                  Caption — texto auxiliar pequeno.
                </Text>
                <Text appearance={{ variant: "button" }} gutterBottom>
                  Button label
                </Text>
                <Text appearance={{ variant: "overline" }}>Overline</Text>
              </View>

              {/* Cores */}
              <View flex={1} dimension={{ minWidth: 280, maxWidth: 480 }} gap={8}>
                <h3>Cores</h3>
                <Text appearance={{ variant: "body1" }} gutterBottom>
                  Cor padrão (texto)
                </Text>
                <Text
                  appearance={{ variant: "body1", color: "primary" }}
                  gutterBottom
                >
                  Primary
                </Text>
                <Text
                  appearance={{ variant: "body1", color: "secondary" }}
                  gutterBottom
                >
                  Secondary
                </Text>
                <Text
                  appearance={{ variant: "body1", color: "tertiary" }}
                  gutterBottom
                >
                  Tertiary
                </Text>
                <Text
                  appearance={{ variant: "body1", color: "quaternary" }}
                  gutterBottom
                >
                  Quaternary
                </Text>
                <Text
                  appearance={{ variant: "body1", color: "success" }}
                  gutterBottom
                >
                  Success
                </Text>
                <Text
                  appearance={{ variant: "body1", color: "warning" }}
                  gutterBottom
                >
                  Warning
                </Text>
                <Text
                  appearance={{ variant: "body1", color: "info" }}
                  gutterBottom
                >
                  Error
                </Text>
                <Text
                  appearance={{ variant: "body1", color: "info" }}
                  gutterBottom
                >
                  Info
                </Text>
                <Text
                  appearance={{ variant: "body1", color: "muted" }}
                  gutterBottom
                >
                  Muted
                </Text>
              </View>

              {/* Alinhamento + extras */}
              <View flex={1} dimension={{ minWidth: 280, maxWidth: 480 }} gap={8}>
                <h3>Alinhamento e extras</h3>
                <Text
                  appearance={{ variant: "body1", align: "left" }}
                  gutterBottom
                >
                  Alinhado à esquerda
                </Text>
                <Text
                  appearance={{ variant: "body1", align: "center" }}
                  gutterBottom
                >
                  Centralizado
                </Text>
                <Text
                  appearance={{ variant: "body1", align: "right" }}
                  gutterBottom
                >
                  Alinhado à direita
                </Text>
                <Text
                  appearance={{ variant: "body1", align: "justify" }}
                  gutterBottom
                >
                  Justificado — o texto se estende para preencher toda a largura
                  disponível do container, distribuindo o espaço entre as
                  palavras de forma uniforme.
                </Text>

                <h3>noWrap (ellipsis)</h3>
                <div style={{ maxWidth: "220px" }}>
                  <Text appearance={{ variant: "body1" }} noWrap gutterBottom>
                    Texto muito longo que não quebra de linha e é truncado com
                    reticências.
                  </Text>
                </div>

                <h3>component="span"</h3>
                <p>
                  Antes do texto,{" "}
                  <Text
                    component="span"
                    appearance={{ variant: "body1", color: "primary" }}
                  >
                    um trecho inline
                  </Text>{" "}
                  e depois do texto.
                </p>
              </View>
            </View>
          </View>
        </View>

        <Space size={{ height: 48 }} />
      </View>
    </View>
  );
}

export default App;
