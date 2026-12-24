#!/usr/bin/env bash

# Color variable
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Refuse to overwrite an existing environment file
if [ -e .env ]; then
    echo -e "${YELLOW}.env already exists. Delete or rename it first if you want to run setup again.${NC}"
    exit 1
fi

# Greet user
echo -e "${NC}Welcome to Environment variables setup process for Exxyll!"
echo -e "${NC}You will guided to type some information to fill at .env file"
echo -e "${RED}Please note that what you type here is not uploaded to anywhere or seen by anyone except yourself\n${NC}"

# Ask user for value to fill in env file
read -s -p "Bot Token: " ENV_TOKEN
echo
read -p "Bot Prefix: " -e ENV_PREFIX
read -s -p "MongoDB String URI: " ENV_MONGOOSE
echo
read -p "Owner ID: " -e ENV_OWNERID

# Mix them to one part, and write it to env file
printf 'TOKEN="%s"\nMONGO="%s"\nOWNERID="%s"\nPREFIX="%s"\n' \
    "${ENV_TOKEN}" "${ENV_MONGOOSE}" "${ENV_OWNERID}" "${ENV_PREFIX}" > .env
echo -e "\n${GREEN}Setup for .env file is done. Keep it safe at your local folder. ${RED}Never try to commit this file or distributing the file!${NC}"
