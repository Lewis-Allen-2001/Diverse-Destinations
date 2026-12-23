import { useState } from "react";

// For buttons that do something which can fail. run(action) runs it, then keeps
// the message it returns, or the message of the error it throws, to show people.
export function useAction() {
  const [state, setState] = useState({ busy: false, message: null, error: null });

  async function run(action) {
    setState({ busy: true, message: null, error: null });
    try {
      const message = await action();
      setState({ busy: false, message, error: null });
    } catch (err) {
      setState({ busy: false, message: null, error: err.message });
    }
  }

  return { ...state, run };
}
