import PropTypes from 'prop-types';
import TemplateSimple from './TemplateSimple.jsx'
import TemplateSpanishSimple from './TemplateSpanishSimple.jsx'
import TemplateSpanishCompact from './TemplateSpanishCompact.jsx'
import TemplateMinimal from './TemplateMinimal.jsx'
import {useState} from 'react'
import css from './Template.module.css'
import AreaImages from './AreaImages.jsx'
import { useOptions } from './Lib.js'

export default function Template ({getter}) {
  const [state, setState] = useState("select")
  const {option, toggle} = useOptions()

  const togglePhoto = () =>   toggle({type:"switch", field: "isPhoto"})
  const toggleEnglish = () => toggle({type:"switch", field: "isEnglish"})
  const toggleImages = () => toggle({type:"switch", field: "isImages"})
  const toggleEducationCaptions = () => toggle({type:"switch", field: "isEducationCaptions"})
  const toggleDocumentCaptions = () => toggle({type:"switch", field: "isDocumentCaptions"})

  const options = [
    "Simple (eng)", "Simple (spa)", "Compact (spa)", "Minimal"
  ]

  const templateStyle = () =>{
    switch (state) {

      case "Simple (eng)":
        return <TemplateSimple getter={getter}/>

      case "Simple (spa)":
        return <TemplateSpanishSimple getter={getter}/>

      case "Compact (spa)":
        return <TemplateSpanishCompact getter={getter}/>

      case "Minimal":
        return <TemplateMinimal getter={getter} option={option} toggle={toggle}/>
    }

  }
  

  return <>

    <section className={css.container}>
      <div  className={css.templateSelection}>
        <select list="options" onChange={(e)=>setState(e.target.value)} value={state}>
          <option value="">-- Choose a Template! --</option>
          {options.map(( opt, indx )=> <option key={indx} value={opt}> {opt} </option>)}
        </select>


    <button className={css.switch} onClick={toggleEnglish} > {option.isEnglish ? "English" : "Español"} </button>
    <button className={css.switch} onClick={togglePhoto} > {option.isPhoto ? "Photo" : "No photo"} </button>
    <button className={css.switch} onClick={toggleImages} > {option.isImages ? "Images" : "No Images"} </button>
    <button className={css.switch} onClick={toggleEducationCaptions} > {option.isEducationCaptions ? "Edu" : "No Edu"} </button>
    <button className={css.switch} onClick={toggleDocumentCaptions} > {option.isDocumentCaptions ? "Doc" : "No Doc"} </button>

      </div>

      {templateStyle()}
      <AreaImages getter={getter} option={option} />
    </section>


    {console.log(state)}

  </>
}

Template.propTypes ={
  getter: PropTypes.object.isRequired,
}
