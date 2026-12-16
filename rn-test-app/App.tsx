import React, { useRef, useState } from "react";
import { ScrollView } from "react-native";
import {
  Accordion,
  Button,
  ButtonGroup,
  Card,
  CheckBox,
  DatePicker,
  Dialogs,
  Divider,
  Form,
  Header,
  Loading,
  Radio,
  ScrollHintIndicator,
  SideMenu,
  Space,
  Switch,
  Text,
  TextField,
  ThemeProvider,
  TimePicker,
  View,
  type FormRef,
  type SideMenuItem,
} from "uni-ui-react-native";

/**
 * Test app (bare RN CLI, no Expo) — validates the Metro bundle by
 * importing and rendering every ported component.
 */
export default function App() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sideMenuOpen, setSideMenuOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState<string | undefined>(undefined);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [group, setGroup] = useState("a");
  const [checked, setChecked] = useState(true);
  const [radio, setRadio] = useState("");
  const [sw, setSw] = useState(true);
  const formRef = useRef<FormRef>(null);

  const menuItems: SideMenuItem[] = [
    { id: "home", label: "Home" },
    {
      id: "more",
      label: "SubMenu",
      children: [
        { id: "child-a", label: "Child A" },
        { id: "child-b", label: "Child B" },
      ],
    },
  ];

  return (
    <ThemeProvider theme="light">
      <View flex={1}>
        <Header title="uni-ui-react-native" />

        <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
          <Text appearance={{ variant: "headline-small" }}>Components</Text>

          {/* Button + variants + loading */}
          <View direction="row" gap={8} wrap>
            <Button label="Open dialog" onClick={() => setDialogOpen(true)} />
            <Button label="Tonal" variant="tonal" />
            <Button label="Outlined" variant="outlined" />
            <Button label="Loading" loading />
          </View>

          {/* Side menu trigger */}
          <Button
            label="Open side menu"
            onClick={() => setSideMenuOpen(true)}
          />

          {/* Loading */}
          <View direction="row" gap={16}>
            <Loading label="spinner" />
            <Loading type="dots" />
            <Loading type="pulse" size="small" />
          </View>

          {/* Card */}
          <Card title="Tonal card" variant="tonal">
            <Text>Card content</Text>
          </Card>

          {/* Selection controls */}
          <View direction="row" gap={16}>
            <CheckBox label="Checkbox" checked={checked} onChange={setChecked} />
            <Radio label="Radio" checked={radio === "x"} onChange={() => setRadio("x")} />
            <Switch label="Switch" checked={sw} onChange={setSw} />
          </View>

          {/* ButtonGroup */}
          <ButtonGroup
            variant="segmented"
            value={group}
            onChange={setGroup}
            options={[
              { value: "a", label: "A" },
              { value: "b", label: "B" },
            ]}
          />

          {/* TextField + Form */}
          <Form
            ref={formRef}
            defaultValues={{ email: "" }}
            onChange={(values) => console.log("form ok", values)}
          >
            <TextField name="email" label="Email" variant="outlined" required />
            <TextField label="Password" type="password" />
            <Button label="Submit" onClick={() => formRef.current?.submit()} />
          </Form>

          {/* Accordion */}
          <Accordion
            variant="card"
            expanded={expanded}
            onExpand={setExpanded}
            items={[
              { id: "1", title: "Item 1", content: <Text>Content 1</Text> },
              { id: "2", title: "Item 2", content: <Text>Content 2</Text> },
            ]}
          />

          {/* Pickers */}
          <DatePicker value={date} onChange={setDate} label="Select date" />
          <TimePicker value={time} onChange={setTime} label="Select time" />

          <Divider />

          {/* ScrollHintIndicator wrapping scrollable content */}
          <ScrollHintIndicator>
            <View gap={4}>
              {Array.from({ length: 30 }, (_, i) => (
                <Text key={i}>Row {i + 1}</Text>
              ))}
            </View>
          </ScrollHintIndicator>

          <Space size={{ height: 24 }} />
          <Text appearance={{ variant: "body-small" }}>
            If this bundle loads on a device, everything was ported.
          </Text>
        </ScrollView>

        <Dialogs
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Dialog"
          buttons={{
            left: { label: "Cancel" },
            right: { label: "OK" },
          }}
        >
          <Text>Dialog content</Text>
        </Dialogs>

        <SideMenu
          open={sideMenuOpen}
          onClose={() => setSideMenuOpen(false)}
          items={menuItems}
        />
      </View>
    </ThemeProvider>
  );
}