


export class Tasks {


  public static get types() {
    return {
      updateSummaries: {
        create: () => {
          return Promise.resolve({message: "Stubbed"})
        }
      }
    }
  }
}