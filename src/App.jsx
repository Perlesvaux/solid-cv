import { useState } from 'react'
//import reactLogo from './assets/react.svg'
//import viteLogo from '/vite.svg'
//import './App.css'
//import ImgUpload from './ImgUpload.jsx'
//import SillyForm from './SillyForm.jsx'
//
import Template from './Template.jsx'
import {useResume} from './Lib.js'

import FieldProfile from './FieldProfile.jsx'
import FieldName from './FieldName.jsx'
import FieldEmail from './FieldEmail.jsx'
import FieldTitle from './FieldTitle.jsx'
import FieldPhone from './FieldPhone.jsx'
import FieldSkills from './FieldSkills.jsx'
import FieldExperience from './FieldExperience.jsx'
import FieldEducation from './FieldEducation.jsx'
import FieldLinks from './FieldLinks.jsx'
import Dump from './Dump.jsx'
import DumpLoader from './DumpLoader.jsx'
import DumpPrint from './DumpPrint.jsx'
import FieldPhoto from './FieldPhoto.jsx'
import FieldReferences from './FieldReferences.jsx'
import FieldDocuments from './FieldDocuments.jsx'
import { useOptions } from './Lib.js'
//import AreaImages from './AreaImages.jsx'
//import TemplateSimple from './TemplateSimple.jsx'

//import './App.css'
import css from './App.module.css'



import img_on from './assets/img_on.svg'
import img_off from './assets/img_off.svg'
import photo_on from './assets/photo_on.svg'
import photo_off from './assets/photo_off.svg'
import english from './assets/english.svg'
import spanish from './assets/spanish.svg'

import edu_caption_on from './assets/edu_caption_on.svg'
import edu_caption_off from './assets/edu_caption_off.svg'
import doc_caption_on from './assets/doc_caption_on.svg'
import doc_caption_off from './assets/doc_caption_off.svg'

export default function App() {
  //const [count, setCount] = useState(0)
  const [selection, setState] = useState("select")

  const [state, action, blueprint] = useResume()

  const print = () => console.log(state)


  const options = [
    "Simple (eng)", "Simple (spa)", "Compact (spa)", "Minimal"
  ]

  const {option, toggle} = useOptions()

  const togglePhoto = () =>   toggle({type:"switch", field: "isPhoto"})
  const toggleEnglish = () => toggle({type:"switch", field: "isEnglish"})
  const toggleImages = () => toggle({type:"switch", field: "isImages"})
  const toggleEducationCaptions = () => toggle({type:"switch", field: "isEducationCaptions"})
  const toggleDocumentCaptions = () => toggle({type:"switch", field: "isDocumentCaptions"})



  //return <>
  //  <AreaImages getter={state} />
  //</>
  //console.log(state)
  print()


  return (
    <main className={css.container}>

      <div className={css.screen}>

      <section className={css.form}>

        <div className={css.field}>
          <h2>Basic info</h2>
          <FieldPhoto getter={state} setter={action} />
          <FieldName getter={state} setter={action} />
          <FieldTitle getter={state} setter={action} />
          <FieldEmail getter={state} setter={action} />
          <FieldPhone getter={state} setter={action} />
          <FieldProfile getter={state} setter={action} />

        </div>

        <div className={css.field}>
          <h2>External Links</h2>
          <FieldLinks getter={state} setter={action} />
        </div>

        <div className={css.field}>
          <h2>Skills</h2>
          <FieldSkills getter={state} setter={action} />
        </div>

        <div className={css.field}>
          <h2>Experience</h2>
          <FieldExperience getter={state} setter={action} />
        </div>

        <div className={css.field}>
          <h2>Education</h2>
          <FieldEducation getter={state} setter={action} />
        </div>


        <div className={css.field}>
          <h2>References</h2>
          <FieldReferences getter={state} setter={action} />
        </div>

        <div className={css.field}>
          <h2>Documents</h2>
          <FieldDocuments getter={state} setter={action} />
        </div>

      </section>


      <Template getter={state} selection={selection} option={option} />


      </div>

      <section className={css.board}>
        <div className={css.options}>
          <div className={css.btns}>
            <button className={css.switch} onClick={toggleEnglish} > <img src={option.isEnglish ? english : spanish}/> </button>
            <button className={css.switch} onClick={togglePhoto} > <img src={option.isPhoto ? photo_on : photo_off}/> </button>
            <button className={css.switch} onClick={toggleImages} > <img src={option.isImages ? img_on : img_off}/> </button>
            <button className={css.switch} onClick={toggleEducationCaptions} > <img src={option.isEducationCaptions ? edu_caption_on : edu_caption_off}/> </button>
            <button className={css.switch} onClick={toggleDocumentCaptions} >  <img src={option.isDocumentCaptions ? doc_caption_on : doc_caption_off}/> </button>
          </div>
          <select list="options" onChange={(e)=>setState(e.target.value)} value={selection}>
            <option value="">-- Choose a Template! --</option>
            {options.map(( opt, indx )=> <option key={indx} value={opt}> {opt} </option>)}
          </select>

        </div>

        <div className={css.dashboard}>
          <DumpLoader getter={state} setter={action}/>
          <Dump getter={state} />
          <DumpPrint/>
        </div>
      </section>

    </main>

  )

}
