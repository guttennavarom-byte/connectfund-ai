import { useState } from "react";

import {
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Trash2,
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";

import api from "../services/api";


// ======================================
// WELCOME MESSAGE
// ======================================

const welcomeMessage = {
  role: "assistant",
  content:
    "Hi! 👋 I'm the CONNECTFUND AI Assistant. I can help you with registration, startup listings, investments, verification, dashboards and other CONNECTFUND questions. How can I help?",
};


// ======================================
// CHATBOT
// ======================================

export default function Chatbot() {

  const [open, setOpen] = useState(false);

  const [messages, setMessages] = useState([
    welcomeMessage,
  ]);

  const [input, setInput] = useState("");

  const [loading, setLoading] = useState(false);


  // ======================================
  // SEND MESSAGE
  // ======================================

  async function sendMessage() {

    const text = input.trim();

    if (!text || loading) {
      return;
    }


    const userMessage = {
      role: "user",
      content: text,
    };


    const updatedMessages = [
      ...messages,
      userMessage,
    ];


    setMessages(updatedMessages);

    setInput("");

    setLoading(true);


    try {

      const response = await api.post(
        "/chatbot",
        {
          messages: updatedMessages,
        }
      );


      const assistantMessage = {
        role: "assistant",
        content:
          response.data?.reply ||
          "Sorry, I couldn't generate a response.",
      };


      setMessages([
        ...updatedMessages,
        assistantMessage,
      ]);

    } catch (error) {

      console.error(
        "CONNECTFUND chatbot error:",
        error
      );


      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content:
            "I'm having trouble connecting right now. Please try again in a moment.",
        },
      ]);

    } finally {

      setLoading(false);

    }
  }


  // ======================================
  // ENTER KEY
  // ======================================

  function handleKeyDown(event) {

    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {

      event.preventDefault();

      sendMessage();

    }
  }


  // ======================================
  // CLEAR CHAT
  // ======================================

  function clearChat() {

    setMessages([
      welcomeMessage,
    ]);

  }


  // ======================================
  // UI
  // ======================================

  return (
    <>

      {/* ================================= */}
      {/* FLOATING CHAT BUTTON */}
      {/* ================================= */}

      <AnimatePresence>

        {!open && (

          <motion.button
            initial={{
              scale: 0,
              opacity: 0,
            }}

            animate={{
              scale: 1,
              opacity: 1,
            }}

            exit={{
              scale: 0,
              opacity: 0,
            }}

            whileHover={{
              scale: 1.08,
            }}

            whileTap={{
              scale: 0.95,
            }}

            onClick={() => setOpen(true)}

            className="
              fixed
              bottom-6
              right-6
              z-[9999]
              w-16
              h-16
              rounded-full
              bg-black
              text-orange-400
              shadow-2xl
              flex
              items-center
              justify-center
              border-4
              border-orange-500
              cursor-pointer
            "

            aria-label="Open CONNECTFUND AI Assistant"
          >

            <Sparkles size={27} />

          </motion.button>

        )}

      </AnimatePresence>


      {/* ================================= */}
      {/* CHAT WINDOW */}
      {/* ================================= */}

      <AnimatePresence>

        {open && (

          <motion.div

            initial={{
              opacity: 0,
              y: 30,
              scale: 0.95,
            }}

            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}

            exit={{
              opacity: 0,
              y: 30,
              scale: 0.95,
            }}

            transition={{
              duration: 0.2,
            }}

            className="
              fixed
              bottom-6
              right-6
              z-[9999]
              w-[380px]
              max-w-[calc(100vw-32px)]
              h-[600px]
              max-h-[calc(100vh-32px)]
              bg-white
              rounded-3xl
              shadow-2xl
              border
              border-gray-200
              overflow-hidden
              flex
              flex-col
            "
          >

            {/* ================================= */}
            {/* HEADER */}
            {/* ================================= */}

            <div
              className="
                bg-black
                text-white
                px-5
                py-4
                flex
                items-center
                justify-between
              "
            >

              <div
                className="
                  flex
                  items-center
                  gap-3
                "
              >

                <div
                  className="
                    w-10
                    h-10
                    rounded-xl
                    bg-orange-500
                    text-black
                    flex
                    items-center
                    justify-center
                  "
                >

                  <Sparkles size={21} />

                </div>


                <div>

                  <h3
                    className="
                      font-black
                      text-sm
                    "
                  >
                    CONNECTFUND AI
                  </h3>


                  <div
                    className="
                      flex
                      items-center
                      gap-1.5
                      text-xs
                      text-gray-400
                    "
                  >

                    <span
                      className="
                        w-2
                        h-2
                        bg-green-400
                        rounded-full
                      "
                    />

                    Online

                  </div>

                </div>

              </div>


              {/* HEADER BUTTONS */}

              <div
                className="
                  flex
                  items-center
                  gap-1
                "
              >

                <button
                  type="button"

                  onClick={clearChat}

                  className="
                    w-9
                    h-9
                    rounded-lg
                    hover:bg-white/10
                    flex
                    items-center
                    justify-center
                    transition
                  "

                  title="Clear chat"
                >

                  <Trash2 size={17} />

                </button>


                <button
                  type="button"

                  onClick={() => setOpen(false)}

                  className="
                    w-9
                    h-9
                    rounded-lg
                    hover:bg-white/10
                    flex
                    items-center
                    justify-center
                    transition
                  "

                  title="Close"
                >

                  <X size={19} />

                </button>

              </div>

            </div>


            {/* ================================= */}
            {/* MESSAGES */}
            {/* ================================= */}

            <div
              className="
                flex-1
                overflow-y-auto
                p-4
                space-y-4
                bg-[#faf9f6]
              "
            >

              {messages.map(
                (message, index) => (

                  <div
                    key={index}

                    className={`
                      flex
                      gap-2
                      ${
                        message.role === "user"
                          ? "justify-end"
                          : "justify-start"
                      }
                    `}
                  >

                    {/* BOT ICON */}

                    {message.role === "assistant" && (

                      <div
                        className="
                          flex-shrink-0
                          w-8
                          h-8
                          rounded-lg
                          bg-black
                          text-orange-400
                          flex
                          items-center
                          justify-center
                        "
                      >

                        <Bot size={16} />

                      </div>

                    )}


                    {/* MESSAGE */}

                    <div
                      className={`
                        max-w-[78%]
                        px-4
                        py-3
                        rounded-2xl
                        text-sm
                        leading-relaxed
                        whitespace-pre-wrap
                        ${
                          message.role === "user"
                            ? "bg-orange-500 text-black rounded-br-md"
                            : "bg-white text-gray-700 border border-gray-100 rounded-bl-md shadow-sm"
                        }
                      `}
                    >

                      {message.content}

                    </div>


                    {/* USER ICON */}

                    {message.role === "user" && (

                      <div
                        className="
                          flex-shrink-0
                          w-8
                          h-8
                          rounded-lg
                          bg-gray-200
                          text-gray-700
                          flex
                          items-center
                          justify-center
                        "
                      >

                        <User size={16} />

                      </div>

                    )}

                  </div>

                )
              )}


              {/* ================================= */}
              {/* TYPING INDICATOR */}
              {/* ================================= */}

              {loading && (

                <div
                  className="
                    flex
                    items-center
                    gap-2
                  "
                >

                  <div
                    className="
                      w-8
                      h-8
                      rounded-lg
                      bg-black
                      text-orange-400
                      flex
                      items-center
                      justify-center
                    "
                  >

                    <Bot size={16} />

                  </div>


                  <div
                    className="
                      bg-white
                      border
                      border-gray-100
                      rounded-2xl
                      rounded-bl-md
                      px-4
                      py-3
                      flex
                      gap-1
                    "
                  >

                    <span
                      className="
                        w-2
                        h-2
                        bg-gray-400
                        rounded-full
                        animate-bounce
                      "
                    />

                    <span
                      className="
                        w-2
                        h-2
                        bg-gray-400
                        rounded-full
                        animate-bounce
                        [animation-delay:150ms]
                      "
                    />

                    <span
                      className="
                        w-2
                        h-2
                        bg-gray-400
                        rounded-full
                        animate-bounce
                        [animation-delay:300ms]
                      "
                    />

                  </div>

                </div>

              )}

            </div>


            {/* ================================= */}
            {/* INPUT AREA */}
            {/* ================================= */}

            <div
              className="
                p-3
                bg-white
                border-t
                border-gray-100
              "
            >

              <div
                className="
                  flex
                  items-center
                  gap-2
                  bg-gray-100
                  rounded-2xl
                  p-2
                "
              >

                <input
                  value={input}

                  onChange={(event) =>
                    setInput(event.target.value)
                  }

                  onKeyDown={handleKeyDown}

                  disabled={loading}

                  placeholder="Ask CONNECTFUND..."

                  className="
                    flex-1
                    bg-transparent
                    outline-none
                    px-3
                    py-2
                    text-sm
                    text-gray-800
                    placeholder:text-gray-400
                    disabled:opacity-50
                  "
                />


                <button
                  type="button"

                  onClick={sendMessage}

                  disabled={
                    loading ||
                    !input.trim()
                  }

                  className="
                    w-10
                    h-10
                    rounded-xl
                    bg-orange-500
                    text-black
                    flex
                    items-center
                    justify-center
                    disabled:opacity-40
                    disabled:cursor-not-allowed
                    hover:bg-orange-400
                    transition
                  "
                >

                  <Send size={17} />

                </button>

              </div>


              <p
                className="
                  text-[10px]
                  text-gray-400
                  text-center
                  mt-2
                "
              >
                CONNECTFUND AI can make mistakes.
                Verify important information.
              </p>

            </div>

          </motion.div>

        )}

      </AnimatePresence>

    </>
  );
}