import json
from src.config.FlowProfile import FlowProfile

import os

class FlowProfileLibrary:

    def __init__(self):

        self.tests = {}

        with open(os.path.dirname(os.path.abspath(__file__)) + "/flow_profile_library.json") as json_file:
            library = json.load(json_file)

            for key in library:

                self.tests[key] = FlowProfile(library[key])

