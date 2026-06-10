### Step 1 for gathering the data fromt he data source and storing it in the database

from langchain_text_spliter import RecursiveCharacterTextSplitter
from langchain.document_loaders import TextLoader


def collector(location):
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000, 
        chunk_overlap=200
    )

    chunks = splitter.split_text(config['data_source'])