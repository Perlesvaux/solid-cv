import PropTypes from 'prop-types';
import TemplateSimple from './TemplateSimple.jsx'
import TemplateSpanishSimple from './TemplateSpanishSimple.jsx'
import TemplateSpanishCompact from './TemplateSpanishCompact.jsx'
import TemplateMinimal from './TemplateMinimal.jsx'
import {useState} from 'react'
import css from './Template.module.css'
import AreaImages from './AreaImages.jsx'
import { useOptions } from './Lib.js'

export default function Template ({getter, selection,  option}) {


  const templateStyle = () =>{
    switch (selection) {

      case "Simple (eng)":
        return <TemplateSimple getter={getter}/>

      case "Simple (spa)":
        return <TemplateSpanishSimple getter={getter}/>

      case "Compact (spa)":
        return <TemplateSpanishCompact getter={getter}/>

      case "Minimal":
        return <TemplateMinimal getter={getter} option={option}/>
    }

  }
  

  return <>

    <section className={css.container}>
      <div  className={css.templateSelection}>



      </div>

      {templateStyle()}
      <AreaImages getter={getter} option={option} />
    </section>


    {console.log(selection)}

  </>
}

Template.propTypes ={
  getter: PropTypes.object.isRequired,
  option: PropTypes.object.isRequired,
  selection: PropTypes.string.isRequired,
}
