const theme = extendTheme({
  config: {
    initialColorMode: "light", // or "dark"
    useSystemColorMode: false, // If true, follows OS preference
  },
  // ...other customizations
});

function extendTheme(arg0: {
  config: {
    initialColorMode: string; // or "dark"
    useSystemColorMode: boolean;
  };
}) {
  throw new Error("Function not implemented.");
}
export default theme;
