import anthropic
import os

client = anthropic.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

def research_agent(research_question):
    # Start with your research question
    messages = [
        {"role": "user", "content": research_question}
    ]

    # Let Claude work iteratively
    while True:
        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=4096,
            messages=messages,
            tools=[{
                "type": "web_search_20250305",
                "name": "web_search"
            }]
        )

        # Add Claude's response to the conversation
        messages.append({"role": "assistant", "content": response.content})

        # Check if Claude is done (no more tool use)
        if response.stop_reason == "end_turn":
            # Extract final answer
            final_text = ""
            for block in response.content:
                if block.type == "text":
                    final_text += block.text
            return final_text

        # If Claude wants to search, the tool use happens automatically
        # Just continue the loop for the next turn
        messages.append({"role": "user", "content": "Continue your research."})

# Use it
result = research_agent("What are the latest developments in TAVR for bicuspid aortic valve?")
print(result)
