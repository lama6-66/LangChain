import truststore
truststore.inject_into_ssl()

import os

from dotenv import load_dotenv
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI

load_dotenv()

def main() -> None:
   
    print("program started")
    person=input("Enter a person name: ")
    DEFAULT_LANGUAGE = "Arabic"
    summary_template = """
        اخبرني عن {person}.
        اعطيني:
        1. ملخص مختصر.
        2. قصتين مثيرة للاهتمام عنهم.


       
    """

    summary_prompt_template=PromptTemplate(
        input_variables=["person"],
        template=summary_template,
    )

    

    llm = ChatOpenAI(
     model="gpt-5",
    openai_api_key=os.getenv("OpenAI_API_KEY"),
    temperature=0,
    timeout=60,      
    max_retries=1,
)

    chain = summary_prompt_template | llm
    response = chain.invoke({"person": person, "language": DEFAULT_LANGUAGE})
    print(response.content)


if __name__ == "__main__":
    main()    
