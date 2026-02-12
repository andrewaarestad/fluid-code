

class TestRunEntry:

    def __init__(self, testRunEntryJson):

        self.name = testRunEntryJson['name']
        self.iterations = int(testRunEntryJson['iterations'])