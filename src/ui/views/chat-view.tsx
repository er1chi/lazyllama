import type { TextareaRenderable, TextRenderable } from "@opentui/core";
import { useKeyboard } from "@opentui/solid";
import { useActivePaneContext } from "../context/active-pane-context";
import { Pane } from "../../types";
import { createResource, createSignal, For, onMount, Show } from "solid-js";
import { toast } from "@opentui-ui/toast";
import type { Message } from "ollama";
import { TEXT_MUTED } from "../themes/theme";
import { ollama } from "../../ollama";
import { useSelectedLocalModel } from "../context/selected-local-model";
import { createStore } from "solid-js/store";
import { Spinner } from "../components/unicode-spinner";

type AppMessage = Message & { timestamp: string }


// TODO: 
export function ChatView() {
  let ref: TextareaRenderable | undefined;
  let textRef: TextRenderable | undefined;
  const [s] = useSelectedLocalModel();
  const [streamedResponse, setStreamedResponse] = createSignal('');
  const [messages, setMessages] = createSignal<AppMessage[]>([])
  const [chatStore, setChatStore] = createStore<{messages: AppMessage[], generated: string, done: boolean }>({ messages: [], generated: '', done: false })
  const [activePaneStore] = useActivePaneContext()

  const sendMessage = async () => {
    // setMessages((m) => [...m, { role: 'assistant', content: '', timestamp: '' }])
    setStreamedResponse("")

    const stream = await ollama.chat({
       model: s.name,
       messages: messages(),
      //  .slice(0, -1),
       stream: true
    })

    toast('receiving stream')
    for await (const chunk of stream) {
      const c = chunk.message.content
      if (c) {
        setStreamedResponse((s) => s + c)
      }

      if (chunk.done) {
        setMessages((m) => [
          ...m,
          {
            role: 'assistant',
            content: streamedResponse(),
            timestamp: new Date().toLocaleString()
          }
        ])
        console.log('done', streamedResponse())

        console.log('after', streamedResponse())
        toast("finished stream")
      }

      setStreamedResponse('')




      // setChatStore('generated', (s) => s + chunk.message.content)
      // if (textRef) {
      //   // console.log("nothing")
      //   textRef.content += chatStore.generated
      // };
      
      // if(chunk.done) setChatStore('done', chunk.done)

      // setMessages((msgs) => {
      //   return msgs.map((m, idx, arr) => {
      //     const last = idx === arr.length - 1
      //     const lastMsg = arr[arr.length - 1]

      //     if (last) {
      //       // console.log() 
      //       return { role: 'assistant', content: lastMsg?.content + chunk.message.content, timestamp: chunk.done ? new Date().toLocaleString() : '' }
      //     }

      //     return m
      //   })
      // })
    }
  }

  const onSubmit = async () => {
    if (!ref || !ref.plainText) return;
    setMessages(m => [
      ...m, 
      { role: 'user', content: ref?.plainText, timestamp: new Date().toLocaleString() }
    ])
    ref?.clear()

    await sendMessage()
  }

  // useKeyboard((key) => {
  //   if(activePaneStore.pane !== Pane.Main && activePaneStore.ctx !== Pane.Chat) return
  //  })

   onMount(() => {
    ref?.focus();
   })

  return (
    <box flexDirection="column" padding={1} height='100%' width='100%'>
      <Show when={messages()?.length > 0}>
        <scrollbox 
          border
          height={'auto'}
          flexShrink={1}
          borderColor={'#fff'}
          scrollbarOptions={{ visible: false }}
          viewportOptions={{
            
          }}
        >
          <For each={messages()}>
            {(m, idx) => {
              const last = idx() === messages().length - 1;

              return (
                <box flexDirection="column" marginBottom={1}>
                  <text ref={last ? textRef : undefined}>{m.content}</text>
                  <box flexDirection="row" alignItems="center">
                    <text style={{ fg: TEXT_MUTED }}>
                      {m.role === 'assistant' ? s.name : m.role} | 
                    </text>
                    <text style={{ fg: TEXT_MUTED }}>{m.timestamp}</text>
                    {/* <Show 
                      when={last && chatStore.done}
                      fallback={<Spinner name='dna' />}
                    >
                      <text style={{ fg: TEXT_MUTED }}>{m.timestamp}</text>
                    </Show> */}
                  </box>
                </box>
              )
            }}
          </For>

          <Show when={streamedResponse().length > 0}>
            <box>
              <text>{streamedResponse()}</text>
              <box>
                <text style={{ fg: TEXT_MUTED }}>{s.name}</text>
                <Spinner name='dna' />
              </box>
            </box>
            

          </Show>
        </scrollbox>
      </Show>

      <textarea 
        id="user-prompt"
        ref={ref}
        marginTop={'auto'} 
        placeholder={'Type here'} 
        onSubmit={onSubmit}
        width={'auto'}
        // backgroundColor={TEXT_MUTED}
        // focusedBackgroundColor={"#fff"}
        // backgroundColor={"#fff"}
        // textColor='#000'
        keyBindings={
          [
            { name: 'return', ctrl: true, action: 'newline' },
            { name: 'return', action: 'submit' },
            // { name: 'return', ctrl: true, action: '' }
          ]
        }
      />
      <box flexDirection="row" alignItems="center" justifyContent="space-between" width='100%'>
        <text>enter</text>  
        <text>{s.name}</text>
      </box>
    </box>
  );
}